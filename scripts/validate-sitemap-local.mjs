import { readFile, access } from "node:fs/promises";
const xml = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const failures = [];
for (const url of urls) {
  const pathname = new URL(url).pathname;
  const file = new URL(`../dist/${pathname === "/" ? "index.html" : `${pathname.slice(1)}index.html`}`, import.meta.url);
  try {
    const html = await readFile(file, "utf8");
    const canonical = html.match(/rel="canonical" href="([^"]+)/)?.[1];
    if (canonical !== url) failures.push({ url, issue: `canonical ${canonical || "missing"}` });
    if ((html.match(/<title\b/gi) || []).length !== 1) failures.push({ url, issue: "title" });
  } catch { failures.push({ url, issue: "missing generated HTML" }); }
}
const duplicateCount = urls.length - new Set(urls).size;
console.log(JSON.stringify({ urls: urls.length, duplicateCount, failures }, null, 2));
if (duplicateCount || failures.length) process.exitCode = 1;
