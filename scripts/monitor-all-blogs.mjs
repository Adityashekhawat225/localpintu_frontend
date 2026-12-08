import { readFile, readdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildBlogSeo } from "../src/utils/blogSeo.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const api = (process.env.ALL_BLOGS_API_URL || "http://localhost:5031/api").replace(/\/$/, "");
const site = (process.env.ALL_BLOGS_SITE_URL || "").replace(/\/$/, "");
const dist = join(root, "dist");
const listingResponse = await fetch(`${api}/blogs`);
if (!listingResponse.ok) throw new Error(`Blog API returned HTTP ${listingResponse.status}`);
const listing = await listingResponse.json();
const blogs = (listing.blogs || []).filter((blog) => blog.isActive !== false && blog.slug);
const failures = [];
const sitemap = await readFile(join(dist, "blog-sitemap.xml"), "utf8");
const localBlogImageFiles = new Set(await readdir(join(dist, "blog-images")));
const nginx = await readFile(join(root, "deploy", "localpintu.com.nginx.conf"), "utf8");
const pass = (ok, message) => { if (!ok) failures.push(message); };
const unescapeHtml = (value) => value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
pass(blogs.length === 64, `Expected 64 active blogs, received ${blogs.length}.`);
const activeSlugs = new Set(blogs.map((blog) => blog.slug));
const redirectRules = [...nginx.matchAll(/rewrite\s+\^\/blogs\/([a-z0-9-]+|\([a-z0-9|\-]+\))\/\?\$\s+\/blogs\/([a-z0-9-]+)\s+permanent;/g)]
  .flatMap(([, sources, target]) => sources.replace(/[()]/g, "").split("|").map(source => [source, target]));
const internalArticleLinks = new Set();
pass(blogs.every((blog) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(blog.slug)), "One or more active URLs are not clean lowercase hyphenated slugs.");
pass(new Set(blogs.map((blog) => blog.slug)).size === blogs.length, "Active article slugs are not unique.");
pass(redirectRules.length > 0, "No legacy blog redirects were found in the Nginx configuration.");
for (const [oldSlug, newSlug] of redirectRules) pass(oldSlug !== newSlug && activeSlugs.has(newSlug), `Redirect /blogs/${oldSlug} does not land on a distinct active article.`);

for (const item of blogs) {
  try {
    let page;
    if (site) {
      const response = await fetch(`${site}/blogs/${item.slug}/`, { redirect: "follow" });
      pass(response.status === 200, `${item.slug}: rendered page returned HTTP ${response.status}.`);
      page = await response.text();
    } else page = await readFile(join(dist, "blogs", item.slug, "index.html"), "utf8");
    let blog = item;
    const embedded = page.match(/<script\b[^>]*id="blog-snapshot-data"[^>]*>([\s\S]*?)<\/script>/i)?.[1];
    if (embedded) {
      try { blog = JSON.parse(embedded).blog || item; } catch { pass(false, `${item.slug}: embedded article data is invalid JSON.`); }
    }
    const title = unescapeHtml(page.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
    const description = unescapeHtml(page.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1] || "");
    const canonical = page.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"/i)?.[1] || "";
    const robots = page.match(/<meta\b[^>]*name="robots"[^>]*content="([^"]*)"/i)?.[1] || "";
    const h1Count = (page.match(/<h1\b/gi) || []).length;
    const h2Count = (page.match(/<h2\b/gi) || []).length;
    const h3Count = (page.match(/<h3\b/gi) || []).length;
    const faqCount = (page.match(/<details\b[^>]*>\s*<summary\b/gi) || []).length;
    const jsonLd = page.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i)?.[1] || "[]";
    let schemas = [];
    try { schemas = JSON.parse(jsonLd); } catch { pass(false, `${item.slug}: invalid JSON-LD.`); }
    const types = new Set(schemas.map((schema) => schema["@type"]));
    const articleText = String(blog.content || "");
    const articleWords = articleText.match(/[\p{L}\p{N}]+/gu)?.length || 0;
    const entry = sitemap.match(new RegExp(`<url>\\s*<loc>https://localpintu\\.com/blogs/${item.slug}<\\/loc>([\\s\\S]*?)<\\/url>`))?.[1] || "";
    const sitemapLastmod = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || "";

    pass(Boolean(blog.metaTitle && blog.metaDescription && blog.focusKeyword && blog.secondaryKeywords), `${item.slug}: SEO title, description or keyword metadata missing in API.`);
    pass(blog.metaTitle.length <= 70 && blog.metaDescription.length >= 80 && blog.metaDescription.length <= 170, `${item.slug}: SEO title or meta description length is outside limits.`);
    pass(articleWords >= 350 && articleText.slice(0, 350).toLowerCase().includes(String(blog.focusKeyword).toLowerCase()), `${item.slug}: article is thin or its primary keyword is missing from the introduction.`);
    pass(title === buildBlogSeo(blog).title, `${item.slug}: page title and expected SEO title disagree.`);
    pass(description.length >= 80 && description.length <= 170, `${item.slug}: description is absent or outside expected length.`);
    pass(canonical === `https://localpintu.com/blogs/${item.slug}`, `${item.slug}: canonical is incorrect.`);
    pass(/index\s*,\s*follow/i.test(robots), `${item.slug}: robots meta is not index, follow.`);
    pass(h1Count === 1 && h2Count >= 4 && h3Count >= 3, `${item.slug}: heading hierarchy incomplete (H1 ${h1Count}, H2 ${h2Count}, H3 ${h3Count}).`);
    pass(faqCount >= 3 && /## Conclusion/.test(blog.content || ""), `${item.slug}: visible FAQ or stored conclusion is missing.`);
    pass(types.has("BlogPosting") && types.has("BreadcrumbList") && types.has("Organization") && types.has("FAQPage"), `${item.slug}: one or more structured-data types are missing.`);
    const heroImage = page.match(/<img\b[^>]*alt="[^"]*LocalPintu Jaipur home-service guide"[^>]*>/i)?.[0] || "";
    const heroSrc = heroImage.match(/\bsrc="([^"]+)"/i)?.[1] || "";
    const localResponsive = [480, 800, 1200].every((width) => page.includes(`/blog-images/${item.slug}-${width}.webp`) && localBlogImageFiles.has(`${item.slug}-${width}.webp`));
    pass(heroSrc.includes(`/blog-images/${item.slug}-1200.webp`) && localResponsive, `${item.slug}: local 480/800/1200 hero images are missing or still use an external image host.`);
    pass(page.includes("Book Service") && page.includes("WhatsApp LocalPintu") && page.includes("book_service_click") && page.includes("whatsapp_click"), `${item.slug}: conversion CTA or tracking missing.`);
    pass(page.includes("blog-floating-contact__button--whatsapp") && page.includes("blog-floating-contact__button--call") && page.includes('data-blog-event="call_click"'), `${item.slug}: floating WhatsApp/call actions or call tracking missing.`);
    pass(page.includes("About the author") && page.includes("/about"), `${item.slug}: author profile link missing.`);
    pass((page.match(/href="\/blogs\//g) || []).length >= 2, `${item.slug}: related article links missing.`);
    for (const link of page.matchAll(/href="\/blogs\/([^"/?#]+)"/g)) {
      if (link[1] !== item.slug) {
        internalArticleLinks.add(`${item.slug} -> ${link[1]}`);
        pass(activeSlugs.has(link[1]), `${item.slug}: internal article link points to inactive/missing blog ${link[1]}.`);
      }
    }
    pass((page.match(/href="https?:\/\//g) || []).length >= 1, `${item.slug}: official external reference missing.`);
    pass(Boolean(entry) && sitemapLastmod === new Date(blog.updatedAt).toISOString(), `${item.slug}: sitemap entry or updated lastmod missing.`);
  } catch (error) {
    failures.push(`${item.slug}: ${error.message}`);
  }
}

if (failures.length) {
  console.error(`All-blog SEO monitor failed (${failures.length} checks):\n- ${failures.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log(`All-blog SEO monitor passed: ${blogs.length} active posts, ${internalArticleLinks.size} article links and ${redirectRules.length} prepared redirects checked for metadata, content structure, canonical/indexability, schema, citations, responsive image URLs, CTAs, analytics and sitemap dates.`);
}
