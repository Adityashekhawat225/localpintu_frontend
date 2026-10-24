import { readFile, writeFile } from "node:fs/promises";
const output = new URL("../reports/seo-2026-10-23/", import.meta.url);
const evidence = JSON.parse(await readFile(new URL("live-evidence.json", output), "utf8"));
const results = [];
let cursor = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (cursor < evidence.sitemapUrls.length) {
    const url = evidence.sitemapUrls[cursor++];
    const redirects = [];
    let current = url;
    try {
      let response;
      for (let hop = 0; hop < 7; hop++) {
        response = await fetch(current, { redirect: "manual", signal: AbortSignal.timeout(15000) });
        if (![301, 302, 303, 307, 308].includes(response.status)) break;
        const next = new URL(response.headers.get("location"), current).href;
        redirects.push({ from: current, to: next, status: response.status });
        await response.body?.cancel();
        if (new URL(next).hostname !== "localpintu.com") throw new Error("Cross-host redirect; not followed");
        if (next === url || redirects.some(item => item.from === next)) throw new Error("Redirect loop");
        current = next;
        if (hop === 6) throw new Error("Redirect limit exceeded");
      }
      const html = await response.text();
      const links = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map(match => {
        try { const link = new URL(match[1], current); return link.hostname === "localpintu.com" ? link.href : null; } catch { return null; }
      }).filter(Boolean);
      results.push({ url, finalUrl: current, status: response.status, redirects, title: html.match(/<title\b[^>]*>(.*?)<\/title>/s)?.[1] || "", canonical: html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1] || "", initialH1Count: (html.match(/<h1\b/g) || []).length, initialRootEmpty: html.includes('<div id="root"></div>'), internalLinks: [...new Set(links)] });
    } catch (error) { results.push({ url, redirects, error: error.message }); }
  }
}));
results.sort((a, b) => a.url.localeCompare(b.url));
const report = { checkedAt: new Date().toISOString(), scope: "All live sitemap URLs from baseline; raw HTML only, no JavaScript execution or authenticated indexation data", summary: { urls: results.length, failures: results.filter(row => row.error || row.status >= 400).length, redirected: results.filter(row => row.redirects.length).length, emptyInitialRoots: results.filter(row => row.initialRootEmpty).length, initialHomepageCanonicals: results.filter(row => row.canonical === "https://localpintu.com/").length }, pages: results };
await writeFile(new URL("sitemap-crawl.json", output), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.summary));
