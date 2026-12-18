import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const screenshots = fileURLToPath(new URL("../../artifacts/blog-layout-verification/", import.meta.url));
const slugs = [
  "washing-machine-drum-repair",
  "fridge-repair-in-jaipur-condensation",
  "fridge-repair-jaipur-door-not-sealing",
  "refrigerator-repair-jaipur-uneven-compartment-cooling",
  "microwave-oven-repair-jaipur-turntable-stopped",
  "geyser-repair-jaipur-repeated-power-trips",
  "ro-service-jaipur-filter-service-record",
  "kitchen-chimney-repair-jaipur-fan-noise",
  "washing-machine-service-jaipur-detergent-residue",
  "samsung-washing-machine-repair-jaipur-error-code-visit"
];
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = resolve(dist, "." + pathname, ...(extname(pathname) ? [] : ["index.html"]));
    if (!file.startsWith(resolve(dist) + sep)) throw new Error("unsafe path");
    res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
});

await new Promise((resolveServer, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolveServer));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const rows = [];
try {
  await (await import("node:fs/promises")).mkdir(screenshots, { recursive: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900, deviceScaleFactor: 1 });
  for (const slug of slugs) {
    const url = `${origin}/blogs/${slug}/`;
    const response = await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });
    await page.waitForSelector(".blog-detail-article", { timeout: 15000 });
    await page.waitForSelector(".premium-header", { timeout: 15000 });
    const result = await page.evaluate(() => ({
      title: document.querySelector(".blog-detail-article h1")?.textContent.trim() || "",
      slug: JSON.parse(document.querySelector("#blog-snapshot-data")?.textContent || "null")?.slug || "",
      hasHeader: Boolean(document.querySelector(".premium-header")),
      hasFooter: Boolean(document.querySelector(".site-footer")),
      hasArticle: Boolean(document.querySelector(".blog-detail-article")),
      hasCta: Boolean(document.querySelector(".blog-detail-cta")),
      hasFloatingContact: Boolean(document.querySelector(".blog-floating-contact")),
      hasLogo: Boolean(document.querySelector(".premium-logo img")),
      canonical: document.querySelector('link[rel="canonical"]')?.href || "",
      module: Boolean(document.querySelector('script[type="module"]')),
      stylesheet: Boolean(document.querySelector('link[rel="stylesheet"][href*="/assets/"]'))
    }));
    assert.equal(response.status(), 200);
    assert.equal(result.slug, slug);
    for (const key of ["hasHeader", "hasFooter", "hasArticle", "hasCta", "hasFloatingContact", "hasLogo", "module", "stylesheet"]) assert.equal(result[key], true, `${slug}: ${key}`);
    assert.equal(result.canonical, `https://localpintu.com/blogs/${slug}/`);
    rows.push({ slug, ...result, passed: true });
    if (slug === "fridge-repair-in-jaipur-condensation" || slug === "washing-machine-drum-repair") await page.screenshot({ path: `${screenshots}/${slug}.png`, fullPage: true });
  }
  await page.close();
} finally { await browser.close(); server.close(); }
console.log(JSON.stringify({ checked: rows.length, passed: rows.filter(row => row.passed).length, rows, screenshots }, null, 2));
