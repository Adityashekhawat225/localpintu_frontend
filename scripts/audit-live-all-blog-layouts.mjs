import { writeFile, mkdir } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const origin = "https://localpintu.com";
const sitemap = await (await fetch(`${origin}/blog-sitemap.xml`, { signal: AbortSignal.timeout(20000) })).text();
const urls = [...sitemap.matchAll(/<loc>(https:\/\/localpintu\.com\/blogs\/[^<]+)<\/loc>/g)].map(match => match[1]);
const rows = [];
let cursor = 0;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
try {
  const workers = 4;
  await Promise.all(Array.from({ length: workers }, async () => {
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(30000);
    while (true) {
      const index = cursor++;
      if (index >= urls.length) break;
      const url = urls[index];
      const slug = new URL(url).pathname.split("/").filter(Boolean).at(-1);
      const errors = [];
      const failedRequests = [];
      page.removeAllListeners("pageerror");
      page.removeAllListeners("requestfailed");
      page.on("pageerror", error => errors.push(error.message));
      page.on("requestfailed", request => {
        const requestUrl = request.url();
        if (!requestUrl.includes("favicon")) failedRequests.push({ url: requestUrl, error: request.failure()?.errorText || "failed" });
      });
      try {
        const response = await page.goto(url, { waitUntil: "domcontentloaded" });
        await page.waitForSelector(".premium-header", { timeout: 15000 });
        await page.waitForSelector(".blog-detail-article", { timeout: 15000 });
        await page.waitForSelector(".site-footer", { timeout: 15000 });
        const result = await page.evaluate(() => {
          const snapshot = JSON.parse(document.querySelector("#blog-snapshot-data")?.textContent || "null");
          return {
            title: document.querySelector(".blog-detail-article h1")?.textContent.trim() || "",
            snapshotSlug: snapshot?.slug || "",
            canonical: document.querySelector('link[rel="canonical"]')?.href || "",
            header: Boolean(document.querySelector(".premium-header")),
            article: Boolean(document.querySelector(".blog-detail-article")),
            cta: Boolean(document.querySelector(".blog-detail-cta")),
            footer: Boolean(document.querySelector(".site-footer")),
            floatingContact: Boolean(document.querySelector(".blog-floating-contact")),
            logo: Boolean(document.querySelector(".premium-logo img")),
            module: Boolean(document.querySelector('script[type="module"]')),
            stylesheet: Boolean(document.querySelector('link[rel="stylesheet"][href*="/assets/"]')),
          };
        });
        const expectedCanonical = `${origin}/blogs/${slug}/`;
        const issues = [];
        if (response?.status() !== 200) issues.push(`HTTP ${response?.status()}`);
        if (result.snapshotSlug !== slug) issues.push("wrong blog snapshot slug");
        if (!result.title) issues.push("missing article title");
        if (result.canonical !== expectedCanonical) issues.push("canonical mismatch");
        for (const key of ["header", "article", "cta", "footer", "floatingContact", "logo", "module", "stylesheet"]) if (!result[key]) issues.push(`missing ${key}`);
        if (errors.length) issues.push(`page errors: ${errors.slice(0, 2).join(" | ")}`);
        rows[index] = { url, slug, status: response?.status() || 0, issues, ...result, failedRequests: failedRequests.slice(0, 3) };
      } catch (error) {
        rows[index] = { url, slug, status: 0, issues: [error.message], failedRequests: failedRequests.slice(0, 3) };
      }
    }
    await page.close();
  }));
} finally {
  await browser.close();
}
const bad = rows.filter(row => row.issues.length);
const report = { checked: rows.length, passed: rows.length - bad.length, failed: bad.length, rows };
await mkdir("reports", { recursive: true });
await writeFile("reports/live-all-blog-layout-audit.json", `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ checked: report.checked, passed: report.passed, failed: report.failed, failures: bad }, null, 2));
process.exitCode = bad.length ? 1 : 0;
