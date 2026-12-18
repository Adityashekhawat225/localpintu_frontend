import { publicPageUrl } from "../src/utils/routeSeoPolicy.js";
import { redirectedBlogSlugs } from "../src/data/blogRedirects.js";

export const escapeXml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[char]));
export function sitemapXml({ services, blogs, site, includeBlogs = false }) {
  if (!Array.isArray(services) || !Array.isArray(blogs)) throw new Error("Sitemap: invalid API response; existing sitemap retained.");
  // Keep the root sitemap limited to the core website pages. Service/application
  // routes and articles have their own discovery paths and must not be mixed into
  // this sitemap.
  const urls = new Map([
    "/",
    "/about",
    "/faqs",
    "/contact",
    "/applications/appliance-repair",
    "/applications/book-a-driver",
    "/applications/home-repair",
    "/applications/cleaning-services",
  ].map(path => [path, null]));
  if (includeBlogs) {
    for (const entry of blogs.filter(item => item.isActive !== false && !redirectedBlogSlugs.has(item.slug))) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug || "")) throw new Error("Sitemap: invalid blogs slug");
      urls.set(`/blogs/${entry.slug}`, entry.updatedAt || entry.createdAt);
    }
  }
  // Nested service URLs still work, but App.jsx redirects them into the selector.
  const body = [...urls].map(([path, modified]) => {
    const date = modified ? new Date(modified) : null;
    const lastmod = date && !Number.isNaN(date.getTime()) && date <= new Date() ? `<lastmod>${date.toISOString()}</lastmod>` : "";
    return `  <url><loc>${escapeXml(publicPageUrl(site, path))}</loc>${lastmod}</url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
