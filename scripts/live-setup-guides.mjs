import { movingGuides } from "../src/data/jaipurMovingGuides.js";
import { writeFile, mkdir } from "node:fs/promises";

const site = "https://localpintu.com";
const output = new URL("../reports/jaipur-december-guides/", import.meta.url);
await mkdir(output, {recursive: true});
async function page(path) {
  const response = await fetch(site + path, {signal: AbortSignal.timeout(15000)});
  return { status: response.status, redirected: response.redirected, url: response.url,
    robots: response.headers.get("x-robots-tag"), body: await response.text() };
}
const [main,blog,robots] = await Promise.all(["/sitemap.xml","/blog-sitemap.xml","/robots.txt"].map(page));
const rows = [];
for (const {slug,title} of movingGuides) {
  const path = "/blogs/" + slug + "/";
  const expected = site + path;
  const issues = [];
  const row = {slug, expected, issues};
  rows.push(row);
  try {
    const article = await page(path);
    row.status = article.status;
    row.finalUrl = article.url;
    row.canonical = article.body.match(/rel="canonical"[^>]*href="([^"]+)"/i)?.[1] || null;
    if (row.status !== 200 || article.redirected) issues.push("HTTP status or redirect");
    if (row.canonical !== expected) issues.push("Canonical mismatch");
    if (!article.body.includes("<h1>" + title + "</h1>")) issues.push("Expected article heading missing");
    if (/noindex/i.test(article.robots || "") || /<meta[^>]*name="robots"[^>]*noindex/i.test(article.body)) issues.push("Noindex");
    if (!main.body.includes("<loc>" + expected + "</loc>")) issues.push("Missing from sitemap");
    if (!blog.body.includes("<loc>" + expected + "</loc>")) issues.push("Missing from blog sitemap");
    if (!blog.body.includes(slug + "-1200.webp</image:loc>")) issues.push("Missing sitemap image");
    if (robots.status !== 200 || !robots.body.includes(site + "/blog-sitemap.xml")) issues.push("Check robots sitemap entry");
  } catch (error) { issues.push(error.message); }
}
const ready = rows.filter(row => !row.issues.length).length;
await writeFile(new URL("live-status.json",output),JSON.stringify({checkedAt:new Date(),ready,rows},null,2));
console.log(ready + "/" + rows.length + " live articles passed publication checks");
if (ready !== rows.length) process.exitCode = 1;
