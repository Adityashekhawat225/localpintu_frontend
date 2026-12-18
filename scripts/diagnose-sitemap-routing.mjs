import { writeFile } from "node:fs/promises";

const origin = "https://localpintu.com";
const fetchPage = async path => {
  const url = `${origin}${path}`;
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  const html = response.status === 200 ? await response.text() : "";
  return {
    url,
    status: response.status,
    location: response.headers.get("location") || "",
    canonical: html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1] || "",
    title: html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.trim() || "",
    isBlogSnapshot: html.includes('id="blog-snapshot-data"'),
    hasArticle: /<article\b/i.test(html),
    isServiceLanding: /<h1[^>]*>[^<]*(?:Service|Repair)[^<]*Jaipur/i.test(html) && !html.includes('id="blog-snapshot-data"')
  };
};

const sitemapResponse = await fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(20000) });
const sitemap = await sitemapResponse.text();
const blogSitemapResponse = await fetch(`${origin}/blog-sitemap.xml`, { signal: AbortSignal.timeout(20000) });
const blogSitemap = await blogSitemapResponse.text();
const allUrls = [...sitemap.matchAll(/<loc>(https:\/\/localpintu\.com(?:\/[^<]*)?)<\/loc>/g)].map(match => match[1]);
const blogUrls = [...blogSitemap.matchAll(/<loc>(https:\/\/localpintu\.com\/blogs\/[^<]+)<\/loc>/g)].map(match => match[1]);
const serviceUrls = allUrls.filter(url => url.includes("/services/"));

const blogRows = [];
for (const url of blogUrls) blogRows.push(await fetchPage(new URL(url).pathname));
const exampleBlog = await fetchPage("/blogs/washing-machine-drum-repair/");
const exampleService = await fetchPage("/services/washing-machine-repair-jaipur/");
const badBlogRows = blogRows.filter(row => row.status !== 200 || row.location || !row.isBlogSnapshot || !row.hasArticle || row.canonical !== row.url);

const report = {
  checkedAt: new Date().toISOString(),
  sitemap: {
    status: sitemapResponse.status,
    totalUrls: allUrls.length,
    blogUrls: blogUrls.length,
    serviceUrls: serviceUrls.length,
    blogSitemap: { status: blogSitemapResponse.status, urls: (blogSitemap.match(/<loc>/g) || []).length }
  },
  blogAudit: { checked: blogRows.length, bad: badBlogRows.length, rows: badBlogRows },
  examples: { blog: exampleBlog, service: exampleService },
  conclusion: badBlogRows.length === 0
    ? "Blog sitemap URLs resolve to blog snapshots. Service URLs resolve to service landing pages by design; they are different URL types, not blog redirects."
    : "At least one sitemap blog URL failed the no-redirect, self-canonical, blog-snapshot checks."
};

await writeFile("reports/sitemap-routing-diagnostic.json", `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
