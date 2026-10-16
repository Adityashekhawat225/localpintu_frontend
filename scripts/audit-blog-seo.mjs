import { mkdir, writeFile } from "node:fs/promises";
import { buildBlogSeo } from "../src/utils/blogSeo.js";
const api = (process.env.VITE_API_BASE_URL || "https://api.localpintu.com/api").replace(/\/$/, "");
const get = async (path) => {
  const response = await fetch(`${api}${path}`, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
};
const listing = await get("/blogs");
if (!Array.isArray(listing.blogs)) throw new Error("Blog API returned no valid listing");
const blogs = listing.blogs.filter(blog => blog.isActive !== false && blog.slug);
const rows = [];
let cursor = 0;
await Promise.all(Array.from({ length: Math.min(4, blogs.length) }, async () => {
  while (cursor < blogs.length) {
    const entry = blogs[cursor++];
    try {
      const { blog } = await get(`/blogs/slug/${encodeURIComponent(entry.slug)}`);
      if (!blog) throw new Error("Article missing");
      const seo = buildBlogSeo(blog, blog.image);
      const words = String(blog.content || "").trim().split(/\s+/).filter(Boolean).length;
      rows.push({ slug: blog.slug, title: seo.title, description: seo.description, canonical: seo.canonical, words,
        issues: [!blog.content?.trim() && "No original article body", !seo.description && "Missing description", !seo.imageUrl && "No crawlable API image", !seo.published && "Missing publication date"].filter(Boolean),
        editorialReview: [words < 250 && "Review content depth for the topic; word count is not a ranking target", !blog.metaDescription?.trim() && "Using excerpt for search description"].filter(Boolean) });
    } catch (error) { rows.push({ slug: entry.slug, issues: [error.message] }); }
  }
}));
rows.sort((a, b) => a.slug.localeCompare(b.slug));
for (const field of ["title", "description"]) {
  const groups = new Map();
  for (const row of rows) if (row[field]) groups.set(row[field], [...(groups.get(row[field]) || []), row]);
  for (const matches of groups.values()) if (matches.length > 1) for (const row of matches) row.issues.push(`Duplicate ${field}: ${matches.map(item => item.slug).join(", ")}`);
}
const report = { generatedAt: new Date().toISOString(), scope: "Published blog API content and shared metadata rules. This does not verify Google indexing, ranking, or rendered HTML.", pages: rows.length, passed: rows.length > 0 && rows.every(row => !row.issues.length), rows };
await mkdir("reports", { recursive: true });
await writeFile("reports/blog-seo-audit.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify({ pages: report.pages, pagesWithIssues: rows.filter(row => row.issues.length).length, needsEditorialReview: rows.filter(row => row.editorialReview?.length).length, report: "reports/blog-seo-audit.json" }));
if (!report.passed) process.exitCode = 1;
