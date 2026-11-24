import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import imageMap from "../src/data/blogImages.json" with { type: "json" };

const site = "https://localpintu.com";
const api = "https://api.localpintu.com/api";
const live = process.argv.includes("--live");
const dist = process.env.JAIPUR_BLOG_DIST || fileURLToPath(new URL("../dist/", import.meta.url));
const slugs = Object.keys(imageMap).filter(slug => imageMap[slug].startsWith("/media/blogs/jaipur-"));
if (slugs.length !== 25) throw new Error(`Expected 25 Jaipur guides, found ${slugs.length}`);
const request = (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
const source = async path => {
  if (!live) return { status: 200, text: await readFile(resolve(dist, path), "utf8") };
  const response = await request(`${site}/${path}`);
  return { status: response.status, text: await response.text() };
};

const gscToken = process.env.LOCALPINTU_GSC_ACCESS_TOKEN;
const gscProperty = process.env.LOCALPINTU_GSC_PROPERTY || "sc-domain:localpintu.com";
const searchEnd = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);
const searchStart = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
async function gscPost(url, body) {
  const response = await request(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${gscToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Search Console HTTP ${response.status}`);
  return response.json();
}

const [mainSitemap, blogSitemap, robots] = await Promise.all(["sitemap.xml", "blog-sitemap.xml", "robots.txt"].map(source));
const publicSlugs = live ? new Set((await (await request(`${api}/blogs`)).json()).blogs.map(blog => blog.slug)) : null;
const unescapeHtml = value => value.replace(/&(?:amp|quot|lt|gt|#39);/g, entity => (
  { "&amp;": "&", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&#39;": "'" }[entity]
));
const linkChecks = new Map();
function checkGuideLink(target) {
  if (!linkChecks.has(target)) {
    linkChecks.set(target, live
      ? Promise.resolve(publicSlugs.has(target.slice("/blogs/".length)))
      : source(`${target.slice(1)}/index.html`).then(page => page.status === 200).catch(() => false));
  }
  return linkChecks.get(target);
}
const rows = [];
for (const slug of slugs) {
  const canonical = `${site}/blogs/${slug}`;
  const issues = [];
  const result = { slug, issues };
  const check = (condition, issue) => { if (!condition) issues.push(issue); };

  if (live) check(publicSlugs.has(slug), "Missing from public API");
  check(mainSitemap.status === 200 && mainSitemap.text.includes(`<loc>${canonical}</loc>`), "Missing from main sitemap");
  check(blogSitemap.status === 200 && blogSitemap.text.includes(`<loc>${canonical}</loc>`), "Missing from blog sitemap");
  check(blogSitemap.text.split("</url>").some(entry => entry.includes(`<loc>${canonical}</loc>`) &&
    entry.includes(`<image:loc>${site}/blog-images/${slug}-1200.webp</image:loc>`)), "Article cover missing from blog sitemap");
  check(robots.status === 200 && robots.text.includes(`${site}/blog-sitemap.xml`), "Blog sitemap missing from robots.txt");
  try {
    const { status, text: html } = await source(live ? `blogs/${slug}` : `blogs/${slug}/index.html`);
    result.status = status;
    check(status === 200, `Page HTTP ${status}`);
    if (status === 200) {
      check((html.match(/<h1\b/g) || []).length === 1, "Expected one H1");
      check((html.match(/rel="canonical"/g) || []).length === 1 && html.includes(`rel="canonical" href="${canonical}"`), "Expected one exact canonical");
      const metaTitle = html.match(/<title[^>]*>([^<]+)<\/title>/)?.[1];
      const metaDescription = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
      check(metaTitle && metaTitle.length <= 82, "SEO title missing or unexpectedly long");
      check(metaDescription && metaDescription.length >= 70 && metaDescription.length <= 185, "SEO description missing or outside expected range");
      const seed = html.match(/<script\b[^>]*id="blog-snapshot-data"[^>]*>([\s\S]*?)<\/script>/)?.[1];
      const saved = seed ? JSON.parse(seed).blog : null;
      const heading = html.match(/<h1>([^<]+)<\/h1>/)?.[1];
      check(Boolean(saved && heading && unescapeHtml(heading) === saved.title), "Exact H1 does not match the saved article");
      check(Boolean(saved && metaTitle && unescapeHtml(metaTitle) === saved.metaTitle), "SEO title does not match the saved article");
      check(Boolean(saved && metaDescription && unescapeHtml(metaDescription) === saved.metaDescription), "Meta description does not match the saved article");
      check(/name="robots" content="index, follow/.test(html), "Index directive missing");
      check(html.includes('aria-label="In this guide"'), "Contents links missing");
      check(html.includes('id="article-faq"'), "Visible FAQ missing");
      const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] || "";
      const guides = [...new Set([...article.matchAll(/href="(\/blogs\/[a-z0-9-]+)"/g)].map(match => match[1]))];
      result.guideLinks = guides;
      check(guides.length >= 2, "Expected a locality guide and an appliance pillar link in the article");
      const linkResults = await Promise.all(guides.map(checkGuideLink));
      guides.forEach((target, index) => check(linkResults[index], `Unavailable linked guide: ${target}`));
      check(/href="\/applications\/appliance-repair\?category=[a-z-]+"/.test(article), "Appliance category booking link missing");
      check([480, 800, 1200].every(width => html.includes(`${slug}-${width}.webp`)), "Responsive images missing");
      const raw = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)?.[1];
      const schema = JSON.parse(raw || "[]");
      check(schema.some(item => item["@type"] === "BlogPosting" && item.url === canonical && item.citation?.length), "Article URL or citations missing from BlogPosting");
      const faq = schema.find(item => item["@type"] === "FAQPage")?.mainEntity || [];
      check(faq.length >= 2 && faq.every(item => item.name && item.acceptedAnswer?.text), "Two complete structured FAQ answers required");
      const visibleQuestions = [...article.matchAll(/<summary>([^<]+)<\/summary>/g)].map(match => unescapeHtml(match[1]));
      check(faq.every(item => visibleQuestions.includes(item.name)), "Structured FAQ questions do not match the rendered questions");
      result.schemaTypes = [...new Set(schema.flatMap(item => item["@type"]))];
      for (const type of ["BlogPosting", "BreadcrumbList", "Organization", "LocalBusiness", "FAQPage"]) {
        check(schema.some(item => [item["@type"]].flat().includes(type)), `${type} structured data missing`);
      }
      if (live) {
        const image = await request(`${site}/blog-images/${slug}-480.webp`, { method: "HEAD" });
        check(image.ok && image.headers.get("content-type")?.includes("image/webp"), "Cover unavailable");
      }
    }
  } catch (error) {
    issues.push(error.message);
  }
  if (live && gscToken) {
    try {
      const inspection = await gscPost("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
        siteUrl: gscProperty, inspectionUrl: canonical,
      });
      result.googleIndex = inspection.inspectionResult?.indexStatusResult;
      const performance = await gscPost(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(gscProperty)}/searchAnalytics/query`, {
        startDate: searchStart,
        endDate: searchEnd,
        dimensions: ["query"],
        dimensionFilterGroups: [{ filters: [{ dimension: "page", operator: "equals", expression: canonical }] }],
        rowLimit: 25,
      });
      result.topSearchQueries = performance.rows || [];
    } catch (error) {
      issues.push(error.message);
    }
  }
  rows.push(result);
}

console.log(JSON.stringify({
  mode: live ? "production" : "local snapshots",
  checked: rows.length,
  passing: rows.filter(row => !row.issues.length).length,
  googleInspection: live && gscToken ? "queried" : "requires an authorized Search Console token and live mode",
  searchWindow: live && gscToken ? { startDate: searchStart, endDate: searchEnd } : undefined,
  rows,
}, null, 2));
if (rows.some(row => row.issues.length)) process.exitCode = 1;
