import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const root = new URL("../dist/", import.meta.url);
const xml = await readFile(new URL("sitemap.xml", root), "utf8");
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const checked = [];
for (const url of urls) {
  const path = new URL(url).pathname;
  const html = await readFile(new URL(`${path === "/" ? "" : path.slice(1)}index.html`, root), "utf8");
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, url);
  assert.equal(html.match(/rel="canonical" href="([^"]+)"/)?.[1], url);
  assert.equal((html.match(/<h1\b/gi) || []).length, 1, url);
  assert.ok(!/<meta[^>]+name="robots"[^>]+noindex/i.test(html), url);
  assert.equal((html.match(/<title\b/g) || []).length, 1, url);
  assert.ok(html.includes("GTM-NJFDVR6S") && html.includes("AW-10929634653"), url);
  checked.push({ url, singleMatchingCanonical: true, singleTitle: true, existingAnalyticsScripts: true, initialH1Count: (html.match(/<h1\b/g) || []).length });
}
await writeFile(new URL("../reports/build-validation.json", import.meta.url), JSON.stringify({ checkedAt: new Date().toISOString(), pages: checked }, null, 2));
console.log(`PASS: ${checked.length} sitemap pages have generated HTML, one matching canonical, one title and retained GTM/Ads. H1 counts recorded separately; this is not a rendered-browser audit.`);
