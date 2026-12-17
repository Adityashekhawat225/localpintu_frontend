import { publicPageUrl } from "../src/utils/routeSeoPolicy.js";
import { redirectedBlogSlugs } from "../src/data/blogRedirects.js";
import { applianceLandingPages } from "../src/data/applianceLandingPages.js";

export const escapeXml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[char]));
export function sitemapXml({ services, blogs, site }) {
  if (!Array.isArray(services) || !Array.isArray(blogs)) throw new Error("Sitemap: invalid API response; existing sitemap retained.");
  const urls = new Map(["/", "/about", "/blogs", "/faqs", "/contact", ...Object.keys(applianceLandingPages)].map(path => [path, null]));
  for (const [prefix, entries] of [["applications", services], ["blogs", blogs]]) {
    for (const entry of entries.filter(item => item.isActive !== false && !(prefix === "blogs" && redirectedBlogSlugs.has(item.slug)))) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug || "")) throw new Error(`Sitemap: invalid ${prefix} slug`);
      urls.set(`/${prefix}/${entry.slug}`, entry.updatedAt || entry.createdAt);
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
