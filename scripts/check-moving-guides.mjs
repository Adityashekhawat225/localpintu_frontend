import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import puppeteer from "puppeteer-core";
import { movingGuides } from "../src/data/jaipurMovingGuides.js";
import { setupLinks } from "../src/data/setupLinks.js";

const root = new URL("../dist/", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const xml = await read("blog-sitemap.xml");
const journal = await read("blogs/index.html");
const images = new Set();
const browser = process.argv.includes("--mobile") && await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = browser && await browser.newPage();
  if (page) {
    await page.setViewport({ width: 360, height: 800, isMobile: true });
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", async req => {
      const url = new URL(req.url());
      if (url.pathname.startsWith("/blog-images/") && !url.pathname.includes("..")) {
        return req.respond({ contentType: "image/webp", body: await readFile(new URL(url.pathname.slice(1), root)) });
      }
      return req.abort();
    });
  }
  assert.equal(movingGuides.length, 9);
  for (const guide of movingGuides) {
    const { slug } = guide;
    const path = "blogs/" + slug + "/";
    const html = await read(path + "index.html");
    const [category, links] = Object.entries(setupLinks).find(([, entries]) => entries.some(([key]) => key === slug));
    assert.ok(journal.includes('href="/' + path + '"'), slug);
    assert.match(guide.content, /\]\(\/blogs\/[a-z-]+\/\)/);
    if (links.length > 1) assert.ok(html.includes('/blogs/' + links.find(([key]) => key !== slug)[0] + '/'), slug);
    const booking = category === "driver" ? "/applications/book-a-driver/" : "/applications/appliance-repair/?category=" + category;
    assert.ok(html.includes('data-blog-event="book_service_click" href="' + booking + '"'), slug);
    assert.ok(html.includes('aria-label="In this guide"') && html.includes('alt="' + guide.imageAlt + '"'), slug);
    assert.ok(html.includes('aria-label="Service estimate"'), slug);
    assert.ok(html.includes('property="og:image:alt"'), slug);
    const schema = JSON.parse(html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]);
    for (const type of ["BlogPosting", "BreadcrumbList", "Organization", "LocalBusiness", "ImageObject", "WebPage"])
      assert.ok(schema.some(s => [s["@type"]].flat().includes(type)), slug + " " + type);
    assert.ok(!schema.some(s => ["FAQPage", "Person", "VideoObject"].includes(s["@type"])));
    const post = schema.find(s => s["@type"] === "BlogPosting");
    assert.equal(post.headline, guide.title);
    assert.equal(post.url, "https://localpintu.com/" + path);
    assert.equal(post.author["@type"], "Organization");
    assert.equal(schema.find(s => s["@type"] === "BreadcrumbList").itemListElement.at(-1).item, post.url);
    const secondary = new Set(guide.secondaryKeywords.split(",").map(value => value.trim()).filter(Boolean));
    assert.ok(secondary.size >= 5 && secondary.size <= 10);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.ok(html.includes('<h1>' + guide.title + '</h1>'));
    assert.ok(html.includes('width="1200" height="675"'));
    assert.ok(!/name="robots"[^>]*noindex/i.test(html));
    assert.equal((html.match(/<details>/g) || []).length, guide.category === "Appliance Repair" ? 4 : 3);
    assert.ok(xml.includes("/blog-images/" + slug + "-1200.webp</image:loc>"), slug);
    for (const width of [480, 800, 1200]) {
      const src = "blog-images/" + slug + "-" + width + ".webp";
      assert.ok(html.includes(src), src);
      const data = await readFile(new URL(src, root));
      const meta = await sharp(data).metadata();
      assert.equal(meta.width, width);
      assert.equal(meta.height, width * 9 / 16);
      assert.equal(meta.format, "webp");
      images.add(data.toString("base64"));
    }
    if (page) {
      await page.setContent(html.replace("<head>", '<head><base href="https://localpintu.com/">'));
      const checks = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        image: document.querySelector("article img").naturalWidth,
        missing: [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.getElementById(a.hash.slice(1))).map(a => a.hash),
      }));
      assert.ok(checks.overflow <= 0 && checks.image && !checks.missing.length, slug + JSON.stringify(checks));
    }
  }
  assert.equal(images.size, 27);
  console.log("PASS 9 articles, contextual links, booking destinations, FAQ, structured data, 27 WebPs" + (page ? ", 360px mobile without JS" : ""));
} finally {
  if (browser) await browser.close();
}
