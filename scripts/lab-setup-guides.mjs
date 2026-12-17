import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import lighthouse from "lighthouse";
import puppeteer from "puppeteer-core";
import { movingGuides } from "../src/data/jaipurMovingGuides.js";

const dist = new URL("../dist/", import.meta.url);
const out = new URL("../reports/jaipur-december-guides/", import.meta.url);
await mkdir(out, { recursive: true });
const files = new Map();
for (const { slug } of movingGuides) {
  files.set("/blogs/" + slug + "/", "blogs/" + slug + "/index.html");
  for (const size of [480, 800, 1200]) {
    const path = "blog-images/" + slug + "-" + size + ".webp";
    files.set("/" + path, path);
  }
}
const server = createServer(async (req, res) => {
  const path = files.get(req.url);
  if (!path) return res.writeHead(404).end();
  try {
    const bytes = await readFile(new URL(path, dist));
    res.writeHead(200, { "content-type": path.endsWith(".html") ? "text/html; charset=utf-8" : "image/webp" });
    res.end(bytes);
  } catch {
    res.writeHead(500).end();
  }
});
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const root = "http://127.0.0.1:" + server.address().port;
  const page = await browser.newPage();
  await page.setViewport({width:390,height:844,isMobile:true,deviceScaleFactor:2});
  await page.setRequestInterception(true);
  page.on("request", req => req.url().startsWith(root + "/") ? req.continue() : req.abort());
  const checks = [];
  for (const {slug,title} of movingGuides) {
    const response = await page.goto(root + "/blogs/" + slug + "/", {waitUntil:"load"});
    const result = await page.evaluate(() => {
      const image = document.querySelector("article img");
      const buttons = document.querySelectorAll('article a[data-blog-event="book_service_click"]');
      document.addEventListener("click",e=>e.preventDefault(),true);
      for (const link of buttons) link.click();
      const events = window.dataLayer.filter(e=>e[1]==="book_service_click").map(e=>e[2]);
      return {heading:document.querySelector("h1").textContent, overflow:document.documentElement.scrollWidth-innerWidth,
        image:image.naturalWidth ? new URL(image.currentSrc).pathname : null, events};
    });
    if (response.status()!==200 || response.request().redirectChain().length || result.heading!==title || result.overflow>0 ||
        !result.image?.includes(slug) || !["estimate","article"].every(p=>result.events.some(e=>e.placement===p && e.blog_slug===slug)))
      throw Error(slug + JSON.stringify(result));
    checks.push({slug,status:response.status(),...result});
  }
  const missing=(await fetch(root+"/blogs/missing-dec17-test/")).status;
  if (missing!==404) throw Error("Missing test route");
  await writeFile(new URL("browser-check.json",out),JSON.stringify({environment:"Local fixture, no external requests",missing,checks},null,2));
  await page.close();
  const rows = [];
  // Warm Chrome before measuring the first article.
  await lighthouse(root + "/blogs/" + movingGuides[0].slug + "/", {
    port:Number(new URL(browser.wsEndpoint()).port),onlyCategories:["performance"],logLevel:"error",blockedUrlPatterns:["https://*"]
  });
  for (const {slug} of movingGuides) {
    const {lhr} = await lighthouse(root + "/blogs/" + slug + "/", {
      port: Number(new URL(browser.wsEndpoint()).port),
      onlyCategories: ["performance", "accessibility"], logLevel: "error",
      blockedUrlPatterns: ["https://*"], disableStorageReset: true,
    });
    if (lhr.runtimeError) throw Error(lhr.runtimeError.message);
    const metrics = lhr.audits;
    const row = {
      slug, performance: Math.round(lhr.categories.performance.score * 100),
      accessibility: Math.round(lhr.categories.accessibility.score * 100),
      lcpMs: Math.round(metrics["largest-contentful-paint"].numericValue),
      cls: Number(metrics["cumulative-layout-shift"].numericValue.toFixed(3)),
      tbtMs: Math.round(metrics["total-blocking-time"].numericValue),
      accessibilityIssues: lhr.categories.accessibility.auditRefs.filter(r => r.weight && metrics[r.id].score === 0).map(r => r.id),
    };
    rows.push(row);
    console.log(slug,row.performance,row.accessibility,row.lcpMs,row.cls,row.accessibilityIssues);
    await writeFile(new URL("mobile-lab.json",out), JSON.stringify({
      environment: "Local Chrome Lighthouse mobile simulation, external HTTPS requests blocked. Not field data.",
      version:lhr.lighthouseVersion,rows,
    },null,2));
  }
} finally {
  server.close();
  await browser.close();
}
