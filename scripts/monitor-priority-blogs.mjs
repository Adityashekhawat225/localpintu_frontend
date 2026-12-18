import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const site = (process.env.PRIORITY_BLOG_SITE_URL || "https://localpintu.com").replace(/\/$/, "");
const canonicalOrigin = (process.env.PRIORITY_BLOG_CANONICAL_ORIGIN || "https://localpintu.com").replace(/\/$/, "");
const api = (process.env.PRIORITY_BLOG_API_URL || "https://api.localpintu.com/api").replace(/\/$/, "");
const siteOrigin = new URL(site).origin;
const targets = JSON.parse((await readFile(join(root, "src/data/blogSeoTargetsNov2026.json"), "utf8")).replace(/^\uFEFF/, ""));
const fetchOk = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "follow" });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return response;
};
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const listingPromise = fetchOk(`${api}/blogs`).then((response) => response.json());
const sitemapPromise = fetchOk(`${site}/blog-sitemap.xml`).then((response) => response.text());
const robotsPromise = fetchOk(`${site}/robots.txt`).then((response) => response.text());
const listing = await listingPromise;
const sitemap = await sitemapPromise;
const robots = await robotsPromise;
const activeSlugs = new Set((listing.blogs || []).filter((blog) => blog.isActive !== false).map((blog) => blog.slug));
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const internalLinks = new Set();
const unavailableTargets = new Set(["electrician-near-me-jaipur", "carpenter-service-in-jaipur"]);

check(robots.includes("Sitemap:") && !/Disallow:\s*\/blogs/i.test(robots), "Robots.txt is missing the sitemap or blocks blog crawling.");
check(!activeSlugs.has("microwave-sparking-repair-jaipur"), "The removed microwave sparking post is active in the public listing.");
check(sitemap.includes("/blogs/microwave-repair-near-me-jaipur"), "The consolidated microwave repair blog is missing from the sitemap.");
check(!sitemap.includes("/blogs/microwave-sparking-repair-jaipur"), "The removed microwave sparking slug remains in the sitemap.");

for (const slug of unavailableTargets) {
  check(!sitemap.includes(`<loc>${canonicalOrigin}/blogs/${slug}</loc>`), `${slug}: unavailable article remains in the sitemap.`);
}

for (const [slug, expected] of Object.entries(targets).filter(([slug]) => !unavailableTargets.has(slug))) {
  try {
    const [{ blog }, pageResponse] = await Promise.all([
      fetchOk(`${api}/blogs/slug/${slug}`).then((response) => response.json()),
      fetchOk(`${site}/blogs/${slug}/`),
    ]);
    const html = await pageResponse.text();
    for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
      try {
        const link = new URL(match[1], `${site}/`);
        if (link.origin === siteOrigin && !link.hash) internalLinks.add(link.href);
      } catch { failures.push(`${slug}: invalid internal link ${match[1]}`); }
    }
    const canonical = `${canonicalOrigin}/blogs/${slug}`;
    const pageTitle = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
    const description = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] || "";
    const canonicalHref = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1] || "";
    const robotsMeta = html.match(/<meta\b[^>]*name="robots"[^>]*content="([^"]+)"/i)?.[1] || "";
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    const h1Text = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() || "";
    const hrefs = [...html.matchAll(/\bhref="([^"]+)"/gi)].map((match) => match[1]);
    const relatedBlogLinks = new Set(hrefs.filter((href) => href.startsWith("/blogs/") && href !== `/blogs/${slug}` && href !== "/blogs"));
    const visibleFaqCount = (html.match(/<details\b[^>]*>\s*<summary\b/gi) || []).length;
    const h2Count = (html.match(/<h2\b/gi) || []).length;
    const h3Count = (html.match(/<h3\b/gi) || []).length;
    const externalReferenceCount = (html.match(/<a\b[^>]*href="https?:\/\//gi) || []).length;
    let schemas = [];
    try { schemas = JSON.parse(html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i)?.[1] || "[]"); }
    catch { failures.push(`${slug}: JSON-LD could not be parsed.`); }
    check(blog?.isActive !== false && activeSlugs.has(slug), `${slug}: article is not active in the API listing.`);
    check(blog?.title === expected.title && blog?.focusKeyword === expected.keyword, `${slug}: live title or primary keyword differs from the approved target.`);
    check(blog?.metaTitle === `${expected.title} | LocalPintu`, `${slug}: SEO title is stale.`);
    check(pageTitle === `${expected.title} | LocalPintu` && h1Text === expected.title, `${slug}: visible H1 or HTML title differs from the target.`);
    check(blog?.metaDescription?.length >= 120 && blog.metaDescription.length <= 170, `${slug}: meta description length is outside 120–170 characters.`);
    check(description === blog.metaDescription, `${slug}: HTML and API meta descriptions do not match.`);
    check(blog?.content?.includes(`## ${expected.guideHeading}`) && blog.content.includes("## Conclusion"), `${slug}: guide or conclusion is missing.`);
    check(blog?.content?.split(/\s+/).filter(Boolean).length >= 350, `${slug}: article body is too short to cover the booking intent usefully.`);
    check(/^##\s.+/m.test(blog?.content || "") && /^###\s.+/m.test(blog?.content || "") && !/\n#\n\n## Step/.test(blog?.content || ""), `${slug}: Markdown heading hierarchy is malformed.`);
    check(/jaipur|mansarovar|vaishali/i.test(blog?.content || ""), `${slug}: Jaipur or target-locality context is missing.`);
    check(canonicalHref === canonical && /index\s*,\s*follow/i.test(robotsMeta), `${slug}: canonical or robots metadata is incorrect.`);
    check(h1Count === 1 && html.includes("BlogPosting") && html.includes("BreadcrumbList") && html.includes("FAQPage") && html.includes('"@type":"Organization"'), `${slug}: visible heading or expected structured data is missing.`);
    const types = new Set(schemas.map((schema) => schema["@type"]));
    check(types.has("BlogPosting") && types.has("BreadcrumbList") && types.has("FAQPage") && types.has("Organization"), `${slug}: JSON-LD schema types are incomplete.`);
    check(html.includes("srcset=") && /\.webp/.test(html) && html.includes("WhatsApp LocalPintu") && html.includes("Book Service"), `${slug}: responsive hero image or conversion CTA is missing.`);
    check(visibleFaqCount >= expected.faqs.length && h2Count >= 5 && h3Count >= 4, `${slug}: visible FAQ or heading structure is incomplete.`);
    check(relatedBlogLinks.size >= 1 && hrefs.some((href) => href.startsWith("/applications/")), `${slug}: a related article or relevant service link is missing.`);
    check(externalReferenceCount >= 1, `${slug}: no visible authoritative external reference is linked.`);
    check(html.includes("view_blog_article") && html.includes("book_service_click") && html.includes("whatsapp_click"), `${slug}: article analytics event markup is missing.`);
    const sitemapEntry = sitemap.match(new RegExp(`<url>\\s*<loc>${canonical.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}<\\/loc>([\\s\\S]*?)<\\/url>`))?.[1] || "";
    const sitemapLastmod = sitemapEntry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || "";
    check(Boolean(sitemapEntry) && sitemapLastmod === new Date(blog.updatedAt).toISOString(), `${slug}: sitemap entry or lastmod is stale.`);
    check(Math.abs(Date.now() - new Date(blog.updatedAt).getTime()) < 180 * 86400000, `${slug}: article has not been reviewed within 180 days.`);
  } catch (error) {
    failures.push(`${slug}: ${error.message}`);
  }
}

const internalResults = await Promise.all([...internalLinks].map(async (url) => {
  try { await fetchOk(url); return null; }
  catch (error) { return `${url}: ${error.message}`; }
}));
failures.push(...internalResults.filter(Boolean));

if (failures.length) {
  console.error(`Priority blog monitor failed (${failures.length} checks):\n- ${failures.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log(`Priority blog monitor passed: ${Object.keys(targets).length - unavailableTargets.size} articles, ${internalLinks.size} internal links, HTTP status, metadata, indexability, schema, responsive images, CTAs, analytics, sitemap dates and removed-post handling.`);
}
