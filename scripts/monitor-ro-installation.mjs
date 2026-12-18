const site = (process.env.RO_BLOG_SITE_URL || "https://localpintu.com").replace(/\/$/, "");
const api = (process.env.RO_BLOG_API_URL || "https://api.localpintu.com/api").replace(/\/$/, "");
const slug = "ro-installation";
const canonicalUrl = `https://localpintu.com/blogs/${slug}`;
const targetUrl = `${site}/blogs/${slug}`;
const request = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "follow" });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return response;
};
const requireMatch = (condition, message) => { if (!condition) throw new Error(message); };

async function main() {
  const [{ blog }, pageResponse, sitemapResponse] = await Promise.all([
    request(`${api}/blogs/slug/${slug}`).then(response => response.json()),
    request(targetUrl),
    request(`${site}/blog-sitemap.xml`),
  ]);
  requireMatch(blog?.slug === slug && blog?.isActive !== false, "RO installation article is missing or inactive.");
  requireMatch(blog.metaTitle === "RO Installation in Jaipur | LocalPintu", "RO blog SEO title drifted.");
  requireMatch(blog.metaDescription?.length >= 120 && blog.metaDescription.length <= 170, "RO blog meta description is outside the 120–170 character range.");
  requireMatch(blog.focusKeyword === "RO installation in Jaipur", "RO blog primary keyword drifted.");
  requireMatch((blog.content || "").includes("## RO installation: step-by-step booking and handover"), "Step-by-step installation guide is missing.");
  requireMatch((blog.content || "").includes("https://www.kent.co.in/pdf/kent-supreme-111111.pdf"), "KENT manufacturer reference is missing.");
  requireMatch((blog.content || "").includes("https://www.eurekaforbes.com/media/downloadfiles/usermanual/AG_CREST_UM.pdf"), "Eureka Forbes manufacturer reference is missing.");

  const html = await pageResponse.text();
  const sitemap = await sitemapResponse.text();
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
  const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1] || "";
  const robots = html.match(/<meta\b[^>]*name="robots"[^>]*content="([^"]+)"/i)?.[1] || "";
  requireMatch(pageResponse.url.replace(/\/$/, "") === targetUrl, "RO article URL redirected away from its canonical URL.");
  requireMatch(title.includes("RO Installation in Jaipur"), "Published RO page title is missing or stale.");
  requireMatch(canonical === canonicalUrl, "Published RO page canonical is missing or incorrect.");
  requireMatch(/index\s*,\s*follow/i.test(robots), "Published RO page is not marked index, follow.");
  requireMatch(html.includes("BlogPosting") && html.includes("BreadcrumbList") && html.includes("FAQPage") && html.includes('"@type":"Organization"'), "Expected RO article structured data is missing.");
  requireMatch(html.includes("RO installation in Jaipur") && html.includes("wa.me/917023320977"), "RO page booking or WhatsApp CTA is missing.");

  const entry = sitemap.split("</url>").find(row => row.includes(`<loc>${canonicalUrl}</loc>`)) || "";
  const lastmod = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || "";
  requireMatch(Boolean(entry), "RO article is missing from blog-sitemap.xml.");
  requireMatch(!sitemap.includes("<loc>https://localpintu.com/blogs/ro-installation-service-jaipur</loc>"), "Duplicate RO installation URL reappeared in blog-sitemap.xml.");
  const modified = new Date(blog.updatedAt || blog.createdAt);
  const lastmodDate = new Date(lastmod);
  requireMatch(lastmod && !Number.isNaN(lastmodDate.getTime()), "RO sitemap lastmod is missing or invalid.");
  requireMatch(Math.abs(lastmodDate.getTime() - modified.getTime()) < 120000, "RO sitemap lastmod does not match the article's updatedAt.");
  requireMatch(Date.now() - modified.getTime() < 180 * 24 * 60 * 60 * 1000, "RO article has not been reviewed or updated within 180 days.");

  console.log(`RO installation SEO monitor passed: HTTP ${pageResponse.status}, canonical and indexability, content, references, structured data, CTAs, sitemap date; last updated ${modified.toISOString()}.`);
}

main().catch(error => { console.error(`RO installation SEO monitor failed: ${error.message}`); process.exitCode = 1; });
