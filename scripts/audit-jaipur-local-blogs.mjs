import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import imageMap from "../src/data/blogImages.json" with { type: "json" };
import applianceCovers from "../src/data/jaipurApplianceCovers.json" with { type: "json" };
import { blogBlocks } from "../src/utils/blogContent.js";
import { buildBlogSeo } from "../src/utils/blogSeo.js";

const site = "https://localpintu.com";
const api = "https://api.localpintu.com/api";
const live = process.argv.includes("--live");
const dist = process.env.JAIPUR_BLOG_DIST || fileURLToPath(new URL("../dist/", import.meta.url));
const applianceGuides = process.argv.includes("--appliance-guides");
const slugs = applianceGuides ? Object.keys(applianceCovers) : Object.keys(imageMap).filter(slug => imageMap[slug].startsWith("/media/blogs/jaipur-"));
const expected = applianceGuides ? 20 : 25;
if (slugs.length !== expected) throw new Error(`Expected ${expected} Jaipur guides, found ${slugs.length}`);
const request = (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
const source = async path => {
  if (!live) return { status: 200, text: await readFile(resolve(dist, path), "utf8") };
  const response = await request(`${site}/${path}`);
  return { status: response.status, text: await response.text(), redirected: response.redirected, finalUrl: response.url,
    robotsHeader: response.headers.get("x-robots-tag") };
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
const journal = applianceGuides ? await source(live ? "blogs" : "blogs/index.html") : null;
const journalSlugs = journal?.status === 200
  ? new Set(Array.from(journal.text.matchAll(/href="\/blogs\/([a-z0-9-]+)\/"/g), match => match[1]))
  : new Set();
const publicSlugs = !live ? null : applianceGuides ? journalSlugs
  : new Set((await (await request(`${api}/blogs`)).json()).blogs.map(blog => blog.slug));
const unescapeHtml = value => value.replace(/&(?:amp|quot|lt|gt|#39);/g, entity => (
  { "&amp;": "&", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&#39;": "'" }[entity]
));
const linkChecks = new Map();
const outbound = new Map();
const articleBodies = new Map();
function checkOutbound(url) {
  if (!outbound.has(url)) {
    outbound.set(url, request(url).then(async response => {
      await response.body?.cancel();
      return { url, status: response.status, ok: response.ok };
    }, error => ({ url, error: error.message, ok: false })));
  }
  return outbound.get(url);
}
const readBuiltFile = path => readFile(resolve(dist, path)).then(bytes => bytes.length > 0, () => false);
async function checkBuiltApplianceGuide({ article, html, slug, canonical, schema, faq, saved, check }) {
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]);
  const anchors = [article, html.match(/<nav aria-label="In this guide">[\s\S]*?<\/nav>/)?.[0] || ""]
    .flatMap(section => Array.from(section.matchAll(/href="#([^"]+)"/g), match => match[1]));
  check(anchors.length > 0 && anchors.every(anchor => ids.filter(id => id === anchor).length === 1), "Missing or ambiguous contents anchor");
  for (const sitemap of [mainSitemap, blogSitemap]) {
    check(sitemap.text.split(`<loc>${canonical}</loc>`).length === 2, "Canonical is missing or repeated in a sitemap");
  }
  const category = article.match(/href="\/applications\/appliance-repair\/?\?category=([a-z-]+)"/)?.[1];
  const [introHeading, openingAnswer] = blogBlocks(saved?.content);
  const renderedCopy = unescapeHtml(article.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
  check(introHeading?.level === 2 && openingAnswer?.type === "paragraph" &&
    openingAnswer.text.split(/\s+/).length <= 65 &&
    renderedCopy.includes(`${introHeading.text} ${openingAnswer.text}`),
  "Topic heading and concise opening answer are missing or out of order");
  const contextualTerms = new Set(saved?.secondaryKeywords?.split(",").map(term => term.trim().toLowerCase()).filter(Boolean));
  check(Boolean(saved?.focusKeyword?.includes("Jaipur") && /\bJaipur\b/i.test(saved.title) &&
    contextualTerms.size >= 2 && !contextualTerms.has(saved.focusKeyword.toLowerCase()) &&
    /exact pincode/i.test(renderedCopy) && category),
  "Missing Jaipur keyword, contextual terms or pincode-based booking guidance");
  check(article.includes("Household examples and technician illustrations are illustrative."), "Editorial sourcing and illustration disclosure missing");
  const booking = article.match(/data-blog-event="book_service_click" href="(\/applications\/appliance-repair\/?\?category=[a-z-]+)">Check availability for [^<]+/)?.[1];
  const authoredBooking = saved?.content?.match(/\]\((\/applications\/appliance-repair\/?\?category=[a-z-]+)\)/)?.[1];
  check(Boolean(booking && booking.replace("/?", "?") === authoredBooking), "Static booking CTA differs from the authored appliance category");
  const files = [
    "about/index.html", "contact/index.html", "applications/appliance-repair/index.html",
    ...(category ? [`applications/appliance-repair/${category}/index.html`] : []),
    ...new Set(Array.from(html.matchAll(/(?:src|href)="\/(assets\/[a-zA-Z0-9_.-]+)"/g), match => match[1])),
  ];
  const exists = await Promise.all(files.map(readBuiltFile));
  files.forEach((file, index) => check(exists[index], `Missing release file: ${file}`));
  for (const width of [480, 800, 1200]) {
    const file = `blog-images/${slug}-${width}.webp`;
    const bytes = await readFile(resolve(dist, file)).catch(() => null);
    check(bytes?.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" && bytes.length <= 200000, `Invalid or oversized WebP: ${file}`);
  }
  const posting = schema.find(item => item["@type"] === "BlogPosting");
  check(posting?.mainEntityOfPage?.["@id"] === canonical && posting?.publisher?.name && posting?.author?.name &&
    posting?.image?.includes(`${site}/blog-images/${slug}-1200.webp`), "Invalid article entity, publisher, author or image");
  const schemaIds = schema.map(item => item["@id"]).filter(Boolean);
  check(schemaIds.length === new Set(schemaIds).size && schema.filter(item => item["@type"] === "BlogPosting").length === 1,
    "Repeated structured data entity");
  const published = Date.parse(posting?.datePublished);
  const modified = Date.parse(posting?.dateModified);
  check(Number.isFinite(published) && Number.isFinite(modified) && modified >= published, "Invalid article publication or modification date");
  if (Number.isFinite(published) && Number.isFinite(modified)) {
    const times = new Set(Array.from(article.matchAll(/<time\b[^>]*datetime="([^"]+)"/g), match => Date.parse(match[1])));
    check(published === Date.parse(saved?.publishedAt || saved?.createdAt) &&
      modified === Date.parse(saved?.updatedAt || saved?.publishedAt || saved?.createdAt) &&
      times.has(published) && times.has(modified), "Visible article dates, content dates and structured data disagree");
  }
  const sections = blogBlocks(saved?.content);
  for (const heading of ["What to check before the visit", "What to ask the technician", "Example booking scenario"]) {
    const index = sections.findIndex(section => section.type === "heading" && section.text === heading);
    const details = index >= 0 ? sections[index + 1] : null;
    check(details?.type === "paragraph" && renderedCopy.includes(`${heading} ${details.text}`),
      `Missing practical editorial section: ${heading}`);
  }
  const breadcrumbs = schema.find(item => item["@type"] === "BreadcrumbList")?.itemListElement || [];
  check(breadcrumbs.at(-1)?.item === canonical && breadcrumbs.every((item, index) => item.position === index + 1), "Invalid breadcrumb order or destination");
  const visibleFaqs = Array.from(article.matchAll(/<summary>([^<]+)<\/summary>\s*<p>([^<]+)<\/p>/g),
    ([, question, answer]) => [unescapeHtml(question), unescapeHtml(answer)]);
  check(faq.length === visibleFaqs.length && faq.every((item, index) =>
    item.name === visibleFaqs[index]?.[0] && item.acceptedAnswer?.text === visibleFaqs[index]?.[1]), "Structured FAQ answers differ from visible copy");
}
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
  const canonical = `${site}/blogs/${slug}/`;
  const issues = [];
  const result = { slug, issues };
  const check = (condition, issue) => { if (!condition) issues.push(issue); };

  if (applianceGuides) check(journalSlugs.has(slug), "Missing from journal");
  else if (live) check(publicSlugs.has(slug), "Missing from public API");
  check(mainSitemap.status === 200 && mainSitemap.text.includes(`<loc>${canonical}</loc>`), "Missing from main sitemap");
  check(blogSitemap.status === 200 && blogSitemap.text.includes(`<loc>${canonical}</loc>`), "Missing from blog sitemap");
  check(blogSitemap.text.split("</url>").some(entry => entry.includes(`<loc>${canonical}</loc>`) &&
    entry.includes(`<image:loc>${site}/blog-images/${slug}-1200.webp</image:loc>`)), "Article cover missing from blog sitemap");
  check(robots.status === 200 && robots.text.includes(`${site}/blog-sitemap.xml`), "Blog sitemap missing from robots.txt");
  try {
    const { status, text: html, redirected, finalUrl, robotsHeader } = await source(live ? `blogs/${slug}/` : `blogs/${slug}/index.html`);
    result.status = status;
    if (live) {
      result.redirected = redirected;
      result.finalUrl = finalUrl;
      if (applianceGuides) {
        check(finalUrl === canonical && !redirected, "Canonical URL redirects or resolves elsewhere");
        check(!/\b(?:noindex|none)\b/i.test(robotsHeader || ""), "Live X-Robots-Tag contains a blocking directive");
        if (process.argv.includes("--slash-forms")) {
          const alias = await source(`blogs/${slug}/`);
          result.slashForm = { status: alias.status, finalUrl: alias.finalUrl, redirected: alias.redirected };
          check(alias.status === 200 && !alias.redirected && alias.finalUrl === canonical, "Slash form did not serve directly");
          check(!/\b(?:noindex|none)\b/i.test(alias.robotsHeader || ""), "Slash form has a blocking X-Robots-Tag");
          check(alias.text.includes(`rel="canonical" href="${canonical}"`) && alias.text.includes('id="blog-snapshot-data"'),
            "Slash form does not serve the target article and its canonical");
        }
      }
    }
    check(status === 200, `Page HTTP ${status}`);
    if (live && applianceGuides && status === 200 && !html.includes(`rel="canonical" href="${canonical}"`)) {
      issues.push("HTTP 200 response lacks the article canonical and cannot verify publication");
    }
    if (status === 200) {
      if (applianceGuides && process.argv.includes("--lightweight")) {
        check(!/<script\b[^>]*type="module"|rel="modulepreload"|rel="stylesheet"[^>]+href="\/assets\//i.test(html),
          "Appliance article still loads the full application or a render-blocking application stylesheet");
        check(html.includes('imagesrcset=') && html.includes('fetchpriority="high"'), "Responsive article cover preload is missing");
      }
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
      const expectedSeo = saved && buildBlogSeo(saved);
      check(Boolean(expectedSeo && metaTitle && unescapeHtml(metaTitle) === expectedSeo.title), "SEO title does not match the effective article metadata");
      check(Boolean(expectedSeo && metaDescription && unescapeHtml(metaDescription) === expectedSeo.description), "Meta description does not match the effective article metadata");
      check(/name="robots" content="index, follow/.test(html), "Index directive missing");
      check(html.includes('aria-label="In this guide"'), "Contents links missing");
      check(html.includes('id="article-faq"'), "Visible FAQ missing");
      const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] || "";
      if (applianceGuides && saved?.content) {
        const body = saved.content.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
        const duplicate = articleBodies.get(body);
        check(!duplicate, `Exact normalized article body repeated on ${duplicate || slug}`);
        articleBodies.set(body, slug);
        if (live || process.argv.includes("--outbound")) {
          const citations = [...new Set(Array.from(article.matchAll(/href="(https:\/\/[^"]+)"/g), match => unescapeHtml(match[1])))]
            .filter(url => !["wa.me", "api.whatsapp.com", "localpintu.com"].includes(new URL(url).hostname));
          result.outbound = await Promise.all(citations.map(checkOutbound));
          check(result.outbound.length > 0 && result.outbound.every(link => link.ok), "Missing or unreachable outbound reference");
        }
      }
      const guides = [...new Set([...article.matchAll(/href="(\/blogs\/[a-z0-9-]+)\/"/g)].map(match => match[1]))];
      result.guideLinks = guides;
      check(guides.length >= 2, "Expected a locality guide and an appliance pillar link in the article");
      const linkResults = await Promise.all(guides.map(checkGuideLink));
      guides.forEach((target, index) => check(linkResults[index], `Unavailable linked guide: ${target}`));
      check(/href="\/applications\/appliance-repair\/?\?category=[a-z-]+"/.test(article), "Appliance category booking link missing");
      check([480, 800, 1200].every(width => html.includes(`${slug}-${width}.webp`)), "Responsive images missing");
      if (applianceGuides) check(article.includes(`alt="${applianceCovers[slug]}"`), "Descriptive cover alt text missing");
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
      if (applianceGuides && !live) await checkBuiltApplianceGuide({ article, html, slug, canonical, schema, faq, saved, check });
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

if (applianceGuides && process.argv.includes("--mobile") && rows.every(row => !row.issues.length)) {
  const script = fileURLToPath(new URL("./check-jaipur-blog-mobile.mjs", import.meta.url));
  const args = [script, "--appliance-guides", ...(live ? ["--live"] : [])];
  const output = await promisify(execFile)(process.execPath, args, { timeout: 300000 })
    .catch(error => ({ stdout: error.stdout || "", error: error.message }));
  try {
    const report = JSON.parse(output.stdout);
    const mobile = new Map(report.rows.map(row => [row.slug, row]));
    const journalCovers = new Map((report.journalCovers || []).map(cover => [cover.slug, cover]));
    for (const row of rows) {
      row.mobile = mobile.get(row.slug);
      if (!row.mobile?.passed) row.issues.push(row.mobile?.error || "Missing mobile rendering result");
      if (!live && !journalCovers.get(row.slug)?.passed) row.issues.push("Journal cover failed mobile verification");
    }
  } catch {
    for (const row of rows) row.issues.push(output.error || "Invalid mobile audit output");
  }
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
