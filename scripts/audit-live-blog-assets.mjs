import { writeFile, mkdir } from "node:fs/promises";
const origin = "https://localpintu.com";
const sitemap = await (await fetch(`${origin}/blog-sitemap.xml`, { signal: AbortSignal.timeout(20000) })).text();
const urls = [...sitemap.matchAll(/<loc>(https:\/\/localpintu\.com\/blogs\/[^<]+)<\/loc>/g)].map(match => match[1]);
const rows = [];
let cursor = 0;
const workers = 12;
await Promise.all(Array.from({ length: workers }, async () => {
  while (true) {
    const index = cursor++;
    if (index >= urls.length) break;
    const url = urls[index];
    try {
      const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
      const html = response.status === 200 ? await response.text() : "";
      const slug = new URL(url).pathname.split("/").filter(Boolean).at(-1);
      const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1] || "";
      const issues = [];
      if (response.status !== 200) issues.push(`HTTP ${response.status}`);
      if (response.headers.get("location")) issues.push(`redirect ${response.headers.get("location")}`);
      if (!html.includes('id="blog-snapshot-data"')) issues.push("missing snapshot");
      if (!html.includes('type="module"')) issues.push("missing module");
      if (!html.match(/rel="stylesheet"[^>]*href="\/assets\//i)) issues.push("missing stylesheet");
      if (canonical !== `${origin}/blogs/${slug}/`) issues.push("canonical mismatch");
      rows[index] = { url, slug, status: response.status, issues, module: html.includes('type="module"'), stylesheet: Boolean(html.match(/rel="stylesheet"[^>]*href="\/assets\//i)), snapshot: html.includes('id="blog-snapshot-data"'), canonical };
    } catch (error) { rows[index] = { url, status: 0, issues: [error.message] }; }
  }
}));
const bad = rows.filter(row => row.issues.length);
const report = { checked: rows.length, passed: rows.length - bad.length, failed: bad.length, rows };
await mkdir("reports", { recursive: true });
await writeFile("reports/live-blog-assets-audit.json", `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ checked: report.checked, passed: report.passed, failed: report.failed, failures: bad }, null, 2));
process.exitCode = bad.length ? 1 : 0;
