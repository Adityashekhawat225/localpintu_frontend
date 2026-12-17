import { readFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { buildBlogSeo } from "../src/utils/blogSeo.js";
import { escapeXml } from "./sitemap-core.mjs";

const origin = "https://localpintu.com";
const site = (process.env.ALL_BLOGS_SITE_URL || "").replace(/\/$/, "");
const dist = new URL("../dist/", import.meta.url);
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const readPage = async path => {
  if (!site) return readFile(new URL(path === "/" ? "index.html" : path.slice(1), dist), "utf8");
  const response = await fetch(site + path, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  if (response.redirected) throw new Error(path + ": unexpected redirect to " + response.url);
  return response.text();
};
const urlsFor = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
const [mainXml, blogXml] = await Promise.all([readPage("/sitemap.xml"), readPage("/blog-sitemap.xml")]);
const urls = urlsFor(mainXml);
const blogs = urlsFor(blogXml);
const active = new Set(blogs);
check(urls.length === Number(process.env.SEO_EXPECTED_CANONICAL_PAGES || 132) && new Set(urls).size === urls.length, "Unexpected or duplicate main sitemap URLs");
check(blogs.length === Number(process.env.SEO_EXPECTED_BLOG_PAGES || 117) && active.size === blogs.length, "Unexpected or duplicate blog sitemap URLs");
check(urls.filter(url => url.startsWith(origin + "/blogs/") && url !== origin + "/blogs/").sort().join("\n") === [...active].sort().join("\n"), "Main and blog sitemaps disagree");

const titles = new Map();
for (const url of urls) {
  try {
    const { pathname, origin: urlOrigin } = new URL(url);
    check(urlOrigin === origin, `${url}: wrong sitemap origin`);
    const page = await readPage(site || pathname === "/" ? pathname : pathname + "index.html");
    const canonical = [...page.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/gi)];
    const title = page.match(/<title[^>]*>(.*?)<\/title>/is)?.[1];
    const description = page.match(/<meta name="description" content="([^"]+)"/i)?.[1];
    check(canonical.length === 1 && canonical[0]?.[1] === url, `${url}: invalid canonical`);
    check(title && !titles.has(title) && description, `${url}: missing metadata or duplicate title with ${titles.get(title) || "another page"}`);
    if (title) titles.set(title, url);
    if (!active.has(url)) continue;

    const blog = JSON.parse(page.match(/<script\b[^>]*id="blog-snapshot-data"[^>]*>([\s\S]*?)<\/script>/i)?.[1] || "null")?.blog;
    const article = page.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1];
    check(blog?.slug === pathname.split("/").filter(Boolean).at(-1) && article && (article.match(/<h1\b/gi) || []).length === 1, `${url}: invalid blog snapshot or article`);
    check(/<meta name="robots" content="index, follow/i.test(page), `${url}: missing index directive`);
    if (blog) {
      const seo = buildBlogSeo(blog);
      const encode = value => escapeXml(value).replaceAll("&apos;", "&#39;");
      check(title === encode(seo.title) && description === encode(seo.description), `${url}: incorrect effective blog metadata`);
      const mainEntry = mainXml.split("</url>").find(entry => entry.includes(`<loc>${url}</loc>`));
      const blogEntry = blogXml.split("</url>").find(entry => entry.includes(`<loc>${url}</loc>`));
      const lastmod = entry => entry?.match(/<lastmod>(.*?)<\/lastmod>/)?.[1];
      check(lastmod(mainEntry) === lastmod(blogEntry), `${url}: sitemap dates disagree`);
    }
    const schemas = JSON.parse(page.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i)?.[1] || "[]");
    check(schemas.some(item => item["@type"] === "BlogPosting" && item.url === url) && schemas.some(item => item["@type"] === "BreadcrumbList"), `${url}: missing or incorrect article structured data`);
    for (const [, href] of page.matchAll(/<a\b[^>]*href="([^"]+)"/gi)) {
      const target = new URL(href.replaceAll("&amp;", "&"), origin);
      if (["localpintu.com", "www.localpintu.com"].includes(target.hostname) && target.pathname.startsWith("/blogs/") && target.pathname !== "/blogs/") {
        check(active.has(origin + target.pathname), `${url}: noncanonical or missing article link ${href}`);
      }
    }
    if (!site) {
      for (const [, src] of article?.matchAll(/<img\b[^>]*src="(\/blog-images\/[^"]+)"/gi) || []) {
        await access(fileURLToPath(new URL(src.slice(1), dist)));
      }
    }
  } catch (error) {
    failures.push(`${url}: ${error.message}`);
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Verified ${urls.length} canonical pages and ${blogs.length} blog snapshots, including metadata, sitemaps and internal article links.`);
}
