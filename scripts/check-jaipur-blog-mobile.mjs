import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import images from "../src/data/blogImages.json" with { type: "json" };

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const articles = Object.keys(images).filter(slug => images[slug].startsWith("/media/blogs/jaipur-"));
assert.equal(articles.length, 25);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = resolve(dist, "." + pathname, ...(extname(pathname) ? [] : ["index.html"]));
    if (!file.startsWith(resolve(dist) + sep)) throw new Error("Unknown route");
    res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
});

let browser;
const rows = [];
try {
  await new Promise((done, reject) => server.once("error", reject).listen(0, "127.0.0.1", done));
  const origin = "http://127.0.0.1:" + server.address().port;
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await page.evaluateOnNewDocument(() => {
      const metrics = { lcp: null, cls: 0 };
      window.jaipurLabMetrics = metrics;
      const observe = (type, callback) => {
        if (PerformanceObserver.supportedEntryTypes.includes(type)) {
          new PerformanceObserver(list => list.getEntries().forEach(callback)).observe({ type, buffered: true });
        }
      };
      observe("largest-contentful-paint", entry => { metrics.lcp = entry.startTime; });
      observe("layout-shift", entry => { if (!entry.hadRecentInput) metrics.cls += entry.value; });
    });
    await page.setRequestInterception(true);
    page.on("request", request => {
      const url = new URL(request.url());
      if (url.pathname.startsWith("/api/")) {
        return request.respond({ status: 503, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: "{}" });
      }
      return url.origin === origin || url.protocol === "data:" ? request.continue() : request.abort();
    });
    while (next < articles.length) {
      const slug = articles[next++];
      const url = origin + "/blogs/" + slug;
      const check = async (selector, javascript) => {
        errors.length = 0;
        await page.setJavaScriptEnabled(javascript);
        const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
        assert.equal(response.status(), 200);
        await page.waitForSelector(selector, { timeout: 10000 });
        const result = await page.evaluate(async selector => {
          const article = document.querySelector(selector);
          const cover = article.querySelector("img");
          if (cover) await cover.decode().catch(() => {});
          const bounds = article.getBoundingClientRect();
          return {
            title: article.querySelector("h1")?.textContent.trim() || document.querySelector("main h1")?.textContent.trim(),
            canonicals: [...document.querySelectorAll('link[rel="canonical"]')].map(link => link.href),
            articleFits: bounds.left >= -1 && bounds.right <= document.documentElement.clientWidth + 1,
            imageLoaded: Boolean(cover?.naturalWidth),
          };
        }, selector);
        assert.ok(result.title, "Article title missing");
        assert.deepEqual(result.canonicals, ["https://localpintu.com/blogs/" + slug]);
        assert.ok(result.articleFits, "Article exceeds mobile viewport");
        assert.ok(result.imageLoaded, "Article cover failed to decode");
        assert.deepEqual(errors, []);
        return result.title;
      };
      try {
        const staticTitle = await check(".blog-snapshot article", false);
        const clientTitle = await check(".blog-detail-article", true);
        assert.equal(staticTitle, clientTitle);
        await page.waitForFunction(() => document.readyState === "complete", { timeout: 10000 });
        await page.waitForFunction(() => Number.isFinite(window.jaipurLabMetrics?.lcp), { timeout: 6000 });
        const metrics = await page.evaluate(() => {
          const navigation = performance.getEntriesByType("navigation")[0];
          const { lcp, cls } = window.jaipurLabMetrics;
          return { lcpMs: Math.round(lcp), cls: Number(cls.toFixed(4)), domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd) };
        });
        rows.push({ slug, passed: true, metrics });
      } catch (error) {
        rows.push({ slug, passed: false, error: error.message });
      }
    }
    await page.close();
  }));
} finally {
  await browser?.close();
  server.close();
}
console.log(JSON.stringify({ viewport: "390 × 844", checked: rows.length, passed: rows.filter(row => row.passed).length, rows }, null, 2));
if (rows.length !== articles.length || rows.some(row => !row.passed)) process.exitCode = 1;
