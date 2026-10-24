import { mkdir, writeFile } from "node:fs/promises";
const site = "https://localpintu.com", api = "https://api.localpintu.com/api";
const output = new URL("../reports/seo-2026-10-23/", import.meta.url);
const get = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
};
const sitemap = await (await get(`${site}/sitemap.xml`)).text();
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const [catalogue, categoryResponse, journal] = await Promise.all(["/appliance-services", "/service-categories", "/blogs"].map(async path => (await get(`${api}${path}`)).json()));
const entries = journal.blogs.filter(blog => blog.isActive !== false);
const blogs = [];
let cursor = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  while (cursor < entries.length) {
    const entry = entries[cursor++];
    try {
      const { blog } = await (await get(`${api}/blogs/slug/${encodeURIComponent(entry.slug)}`)).json();
      blogs.push({ slug: blog.slug, title: blog.title, words: String(blog.content || "").replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length, content: blog.content || "", excerpt: blog.excerpt, updatedAt: blog.updatedAt, metaTitle: blog.metaTitle, metaDescription: blog.metaDescription });
    } catch (error) { blogs.push({ slug: entry.slug, error: error.message }); }
  }
}));
const samples = [];
for (const path of ["/", "/about", "/contact", "/applications/appliance-repair", "/applications/home-repair", "/applications/appliance-repair/washing-machine", "/blogs", `/blogs/${blogs.find(blog => !blog.error).slug}`, "/seo-audit-nonexistent-20261023"]) {
  const response = await get(`${site}${path}`), html = await response.text();
  samples.push({ path, status: response.status, finalUrl: response.url, bytes: html.length, title: html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1], canonical: html.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0], h1Count: (html.match(/<h1\b/g) || []).length, rootEmpty: html.includes('<div id="root"></div>') });
}
const evidence = { checkedAt: new Date().toISOString(), sitemapUrls, services: catalogue.services.map(({ _id, slug, title, isActive }) => ({ _id, slug, title, isActive })), categories: categoryResponse.serviceCategories.map(({ slug, title, isActive, serviceId }) => ({ slug, title, isActive, serviceId })), blogs, samples };
await mkdir(output, { recursive: true });
await writeFile(new URL("live-evidence.json", output), JSON.stringify(evidence, null, 2));
console.log(JSON.stringify({ sitemap: sitemapUrls.length, legacy: sitemapUrls.filter(url => new URL(url).pathname.startsWith("/applications/") && new URL(url).pathname.split("/").filter(Boolean).length > 2).length, services: evidence.services, blogs: blogs.length, emptyBodies: blogs.filter(blog => blog.words === 0).length, failedBlogs: blogs.filter(blog => blog.error), samples }, null, 2));
