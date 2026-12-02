import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import images from "../src/data/blogImages.json" with { type: "json" };
import applianceCovers from "../src/data/jaipurApplianceCovers.json" with { type: "json" };
import { getJaipurApplianceGuide } from "../src/data/jaipurApplianceGuides.js";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const applianceGuides = process.argv.includes("--appliance-guides");
const live = process.argv.includes("--live");
const desktop = process.argv.includes("--desktop");
const viewport = desktop
  ? { width: 1366, height: 900, deviceScaleFactor: 1 }
  : { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const articles = applianceGuides ? Object.keys(applianceCovers) : Object.keys(images).filter(slug => images[slug].startsWith("/media/blogs/jaipur-"));
assert.equal(articles.length, applianceGuides ? 20 : 25);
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
let journalCovers;
try {
  if (!live) await new Promise((done, reject) => server.once("error", reject).listen(0, "127.0.0.1", done));
  const origin = live ? "https://localpintu.com" : "http://127.0.0.1:" + server.address().port;
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  async function preparePage(page) {
    await page.setViewport(viewport);
    await page.setRequestInterception(true);
    page.on("request", request => {
      const url = new URL(request.url());
      if (!live && url.pathname.startsWith("/api/")) {
        return request.respond({ status: 503, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: "{}" });
      }
      return live || url.origin === origin || url.protocol === "data:" ? request.continue() : request.abort();
    });
  }
  let next = 0;
  const workers = applianceGuides && process.argv.includes("--serial") ? 1 : 4;
  await Promise.all(Array.from({ length: workers }, async () => {
    const page = await browser.newPage();
    const errors = [];
    const bookingEvents = [];
    if (applianceGuides && !live) {
      await page.exposeFunction("recordJaipurBookingEvent", (name, data) => bookingEvents.push({ name, data }));
    }
    page.on("pageerror", error => errors.push(error.message));
    await preparePage(page);
    await page.evaluateOnNewDocument(() => {
      const metrics = { lcp: null, cls: 0, lcpElement: null, lcpImage: null };
      window.jaipurLabMetrics = metrics;
      const observe = (type, callback) => {
        if (PerformanceObserver.supportedEntryTypes.includes(type)) {
          new PerformanceObserver(list => list.getEntries().forEach(callback)).observe({ type, buffered: true });
        }
      };
      observe("largest-contentful-paint", entry => {
        metrics.lcp = entry.startTime;
        metrics.lcpElement = entry.element?.tagName || null;
        metrics.lcpImage = entry.url || null;
      });
      observe("layout-shift", entry => { if (!entry.hadRecentInput) metrics.cls += entry.value; });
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
          const coverBounds = cover?.getBoundingClientRect();
          return {
            title: article.querySelector("h1")?.textContent.trim() || document.querySelector("main h1")?.textContent.trim(),
            canonicals: [...document.querySelectorAll('link[rel="canonical"]')].map(link => link.href),
            articleFits: bounds.left >= -1 && bounds.right <= document.documentElement.clientWidth + 1,
            imageLoaded: Boolean(cover?.naturalWidth),
            imageSource: cover?.currentSrc,
            imageFit: cover ? getComputedStyle(cover).objectFit : null,
            imageRatio: coverBounds?.width / coverBounds?.height,
          };
        }, selector);
        assert.ok(result.title, "Article title missing");
        assert.deepEqual(result.canonicals, ["https://localpintu.com/blogs/" + slug]);
        assert.ok(result.articleFits, "Article exceeds mobile viewport");
        assert.ok(result.imageLoaded, "Article cover failed to decode");
        if (applianceGuides) {
          const imagePath = new URL(result.imageSource).pathname;
          assert.ok([480, 800, 1200].some(width => imagePath === `/blog-images/${slug}-${width}.webp`),
            "Browser did not select an article-specific responsive WebP");
          assert.equal(result.imageFit, "contain", "Cover styling allows cropping");
          assert.ok(Math.abs(result.imageRatio - 1.6) < 0.02, "Cover does not preserve the 8:5 image ratio");
        }
        assert.deepEqual(errors, []);
        return result.title;
      };
      try {
        const staticTitle = await check(".blog-snapshot article", false);
        const clientSelector = applianceGuides
          ? (live ? ".blog-detail-article, .blog-snapshot article" : ".blog-snapshot article")
          : ".blog-detail-article";
        const clientTitle = await check(clientSelector, true);
        assert.equal(staticTitle, clientTitle);
        await page.waitForFunction(() => document.readyState === "complete", { timeout: 10000 });
        await page.waitForFunction(() => Number.isFinite(window.jaipurLabMetrics?.lcp), { timeout: 6000 });
        const metrics = await page.evaluate(() => {
          const navigation = performance.getEntriesByType("navigation")[0];
          const { lcp, cls, lcpElement, lcpImage } = window.jaipurLabMetrics;
          return {
            lcpMs: Math.round(lcp), cls: Number(cls.toFixed(4)), lcpElement,
            lcpImage: lcpImage ? new URL(lcpImage).pathname : null,
            responseStartMs: Math.round(navigation.responseStart),
            domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
          };
        });
        let booking;
        if (applianceGuides && !live) {
          const expected = getJaipurApplianceGuide(slug).content.match(/\]\((\/applications\/appliance-repair\?category=[a-z-]+)\)/)?.[1];
          assert.ok(expected, "Guide has no authored appliance booking destination");
          const selector = 'article a[data-blog-event="book_service_click"][href^="/applications/appliance-repair"]';
          const href = await page.$eval(selector, link => link.getAttribute("href"));
          assert.equal(href, expected, "Rendered booking CTA differs from the authored category");
          bookingEvents.length = 0;
          await page.evaluate(() => {
            window.gtag = (command, name, data) => {
              if (command === "event" && name === "book_service_click") window.recordJaipurBookingEvent(name, data);
            };
          });
          await Promise.all([page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 15000 }), page.click(selector)]);
          await page.waitForFunction(target => location.pathname + location.search === target, { timeout: 10000 }, expected);
          assert.deepEqual(bookingEvents, [{ name: "book_service_click", data: { blog_slug: slug } }]);
          booking = { destination: expected, event: "book_service_click" };
        }
        rows.push({ slug, passed: true, metrics, ...(booking ? { booking } : {}) });
      } catch (error) {
        rows.push({ slug, passed: false, error: error.message });
      }
    }
    await page.close();
  }));
  if (applianceGuides && !live) {
    const page = await browser.newPage();
    await preparePage(page);
    await page.goto(origin + "/blogs", { waitUntil: "domcontentloaded", timeout: 15000 });
    const selector = ".allBlogs .jaipur-appliance-featured-cover > img, .allBlogs .jaipur-appliance-card-cover > img";
    await page.waitForFunction((query, count) => document.querySelectorAll(query).length === count, { timeout: 10000 }, selector, articles.length);
    journalCovers = await page.$$eval(selector, async covers => Promise.all(covers.map(async cover => {
      cover.loading = "eager";
      await cover.decode().catch(() => {});
      const slug = new URL(cover.parentElement.href).pathname.split("/").pop();
      const path = cover.currentSrc ? new URL(cover.currentSrc).pathname : null;
      return {
        slug,
        passed: Boolean(cover.naturalWidth && getComputedStyle(cover).objectFit === "contain" &&
          [480, 800, 1200].some(width => path === `/blog-images/${slug}-${width}.webp`)),
      };
    })));
    await page.close();
  }
} finally {
  await browser?.close();
  server.close();
}
console.log(JSON.stringify({ viewport: `${viewport.width} × ${viewport.height}`, checked: rows.length, passed: rows.filter(row => row.passed).length, rows, journalCovers }, null, 2));
if (rows.length !== articles.length || rows.some(row => !row.passed) || journalCovers?.some(cover => !cover.passed)) process.exitCode = 1;
