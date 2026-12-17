import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { addJaipurDriverGuides } from "../src/data/jaipurDriverGuides.js";
import { articleFaqsForBlog } from "../src/utils/blogSeo.js";
import { DRIVER_PLAN_INTRO } from "../src/data/driverCatalogueSeo.js";

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const guides = addJaipurDriverGuides([]);
const site = "https://localpintu.com";
const live = process.argv.includes("--live");
const measurePerformance = process.argv.includes("--lighthouse");
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".xml": "application/xml" };
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    const file = resolve(dist, "." + path, ...(extname(path) ? [] : ["index.html"]));
    assert.ok(file.startsWith(dist + sep));
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});

let browser;
try {
  if (!live) await new Promise((done, fail) => server.once("error", fail).listen(0, "127.0.0.1", done));
  const origin = live ? site : "http://127.0.0.1:" + server.address().port;
  const sitemapResponses = await Promise.all(["/robots.txt", "/sitemap.xml", "/blog-sitemap.xml", "/blogs"].map(path => fetch(origin + path)));
  assert.ok(sitemapResponses.every(response => response.ok), "Robots, journal and both sitemaps must return HTTP 200");
  const [robots, sitemap, imageSitemap, journal] = await Promise.all(sitemapResponses.map(response => response.text()));
  if (live) {
    const catalogue = await fetch("https://api.localpintu.com/api/appliance-services", { signal: AbortSignal.timeout(15000) });
    assert.ok(catalogue.ok, "Production service catalogue request failed");
    const { services } = await catalogue.json();
    assert.ok(Array.isArray(services), "Invalid production service catalogue");
    const missing = guides.flatMap(({ slug }) => {
      const route = "/blogs/" + slug;
      const locations = [
        ...(!sitemap.includes(site + route + "</loc>") ? ["sitemap"] : []),
        ...(!imageSitemap.includes(site + route + "</loc>") ? ["blog sitemap"] : []),
        ...(!journal.includes(route) ? ["journal"] : []),
      ];
      return locations.length ? [slug + " missing from " + locations.join(", ")] : [];
    });
    if (!services.some(({ slug, isActive }) => slug === "book-a-driver" && isActive !== false)) {
      missing.push("Book a Driver is missing from the production catalogue");
    }
    assert.equal(missing.length, 0, missing.join("\n"));
  }
  assert.ok(robots.includes(site + "/blog-sitemap.xml"));
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  if (!live) {
    await page.setRequestInterception(true);
    page.on("request", async request => {
      const url = new URL(request.url());
      const localCatalogueRequest = process.argv.includes("--links") && url.origin === "http://localhost:5031"
        && (request.method() === "GET" || request.method() === "OPTIONS");
      if (localCatalogueRequest) {
        const headers = {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Credentials": "true",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": request.headers()["access-control-request-headers"] || "content-type",
        };
        if (request.method() === "OPTIONS") return request.respond({ status: 204, headers });
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) }).catch(() => null);
        return response ? request.respond({ status: response.status, headers, contentType: response.headers.get("content-type") || "application/json", body: Buffer.from(await response.arrayBuffer()) }) : request.abort();
      }
      return url.origin === origin || url.protocol === "data:" ? request.continue() : request.abort();
    });
  }
  await page.setJavaScriptEnabled(false);
  if (!live && process.argv.includes("--links")) {
    const path = "/applications/book-a-driver";
    const response = await page.goto(origin + path);
    assert.equal(response.status(), 200);
    const catalogue = await page.evaluate(() => ({
      title: document.title,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      heading: document.querySelector("main h1")?.textContent,
      shareImages: [...document.querySelectorAll('meta[property="og:image"]')].map(meta => meta.content),
      plans: [...document.querySelectorAll("main li")].map(item => item.textContent),
      pillar: document.querySelector('main a[href="/blogs/hire-driver-in-jaipur/"]')?.getAttribute("href"),
      schemas: [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(node => JSON.parse(node.textContent)),
    }));
    assert.equal(catalogue.title, "Book a Driver in Jaipur for Your Own Car | LocalPintu");
    assert.equal(catalogue.canonical, site + path + "/");
    assert.equal(catalogue.heading, "Book a Driver in Jaipur for Your Own Car");
    assert.deepEqual(catalogue.shareImages, [site + "/blog-images/hire-driver-in-jaipur-1200.webp"]);
    const shareImage = await fetch(origin + "/blog-images/hire-driver-in-jaipur-1200.webp");
    assert.ok(shareImage.ok);
    assert.match(shareImage.headers.get("content-type"), /^image\/webp/);
    await shareImage.body.cancel();
    assert.equal(catalogue.pillar, "/blogs/hire-driver-in-jaipur/");
    assert.deepEqual([...catalogue.plans].sort(), [
      "6-Hour Driver Hire", "8-Hour Driver Hire", "10-Hour Driver Hire",
      "Full-Day Driver Hire (12 Hours)", "Outstation Driver Hire (Per Day)",
    ].sort());
    const service = catalogue.schemas.find(schema => schema["@type"] === "Service");
    assert.equal(service.url, site + path);
    assert.ok(catalogue.schemas.some(schema => schema["@id"] === service.provider["@id"]));
    assert.ok(catalogue.schemas.some(schema => schema["@type"] === "BreadcrumbList"));
    assert.ok(sitemap.includes(site + path + "</loc>"));
  }
  const results = [];
  const articleCopy = new Map();
  const destinations = new Set();
  for (const guide of guides) {
    const route = "/blogs/" + guide.slug;
    const canonical = site + route + "/";
    assert.ok(sitemap.includes(canonical) && journal.includes(route), guide.slug + " sitemap/journal link");
    assert.ok(imageSitemap.includes(canonical) && imageSitemap.includes(guide.slug + "-1200.webp"));
    const response = await page.goto(origin + route, { waitUntil: "load" });
    assert.equal(response.status(), 200, guide.slug);
    const document = await page.evaluate(() => {
      const value = selector => document.querySelector(selector)?.getAttribute("content");
      const image = document.querySelector("article img");
      const article = document.querySelector("article");
      const headings = [...article.querySelectorAll("h2[id]")];
      const navigation = article.querySelector("nav[aria-label='In this guide']");
      return {
        h1: [...document.querySelectorAll("h1")].map(item => item.textContent),
        canonical: [...document.querySelectorAll("link[rel=canonical]")].map(item => item.href),
        title: document.title,
        description: value("meta[name=description]"),
        robots: value("meta[name=robots]"),
        imageAlt: image?.alt,
        imageWidth: image?.naturalWidth,
        srcset: image?.srcset,
        faq: [...article.querySelectorAll("details")].map(item => ({
          question: item.querySelector("summary")?.textContent.trim(),
          answer: item.querySelector("p")?.textContent.trim(),
        })),
        overflow: document.documentElement.scrollWidth > innerWidth,
        toc: headings.filter(heading => navigation?.querySelector('a[href="#' + heading.id + '"]')).length,
        links: [...article.querySelectorAll("a[href]")].map(link => link.getAttribute("href")),
        copy: [...article.querySelectorAll("p")].map(item => item.textContent),
        bookingEvent: Boolean(article.querySelector('a[data-blog-event="book_service_click"][href="/applications/book-a-driver/"]')),
        schemas: [...document.querySelectorAll("script[type='application/ld+json']")].flatMap(script => JSON.parse(script.textContent)),
      };
    });
    assert.deepEqual(document.h1, [guide.title]);
    assert.deepEqual(document.canonical, [canonical]);
    assert.equal(document.title, guide.metaTitle);
    assert.equal(document.description, guide.metaDescription);
    assert.match(document.robots, /^index, follow/);
    assert.equal(document.imageAlt, guide.imageAlt);
    assert.ok(document.imageWidth > 0 && [480, 800, 1200].every(width => document.srcset.includes(width + "w")));
    assert.ok(document.toc >= 3 && !document.overflow);
    assert.deepEqual(document.faq, articleFaqsForBlog(guide));
    assert.ok(document.links.includes("/applications/book-a-driver/"));
    assert.ok(document.bookingEvent, guide.slug + " is missing a tracked booking CTA");
    for (const link of document.links.filter(link => link.startsWith("/") || (link.startsWith("https://") && !link.startsWith("https://wa.me/")))) destinations.add(link);
    const copy = document.copy.map(paragraph => paragraph.trim()).filter(Boolean);
    articleCopy.set(guide.slug, copy);
    for (const link of document.links.filter(link => link.startsWith("/blogs/") && link !== "/blogs/")) {
      assert.ok(guides.some(({ slug }) => link === "/blogs/" + slug + "/"));
    }
    for (const type of ["BlogPosting", "BreadcrumbList", "Organization", "LocalBusiness", "FAQPage"]) {
      assert.ok(document.schemas.some(schema => [schema["@type"]].flat().includes(type)), guide.slug + " missing " + type);
    }
    assert.equal(document.schemas.find(schema => schema["@type"] === "BlogPosting").url, canonical);
    const faqSchema = document.schemas.find(schema => schema["@type"] === "FAQPage");
    assert.deepEqual(faqSchema.mainEntity.map(entry => ({
      question: entry.name, answer: entry.acceptedAnswer.text,
    })), document.faq);
    results.push({ slug: guide.slug, http: response.status(), mobileNoJs: true, responsiveImageWidth: document.imageWidth, faq: document.faq.length });
  }
  const paragraphCounts = new Map();
  for (const copy of articleCopy.values()) {
    for (const paragraph of new Set(copy)) paragraphCounts.set(paragraph, (paragraphCounts.get(paragraph) || 0) + 1);
  }
  const articleBodies = [...articleCopy.values()].map(copy => copy.filter(paragraph => paragraphCounts.get(paragraph) < guides.length).join("\n"));
  assert.ok(articleBodies.every(body => body.length > 500), "Every article needs substantial topic-specific copy");
  assert.equal(new Set(articleBodies).size, guides.length, "Duplicate driver article bodies");
  if (process.argv.includes("--links")) {
    const localCatalogue = live ? null : await fetch("http://localhost:5031/api/appliance-services", { signal: AbortSignal.timeout(15000) });
    if (localCatalogue) {
      assert.ok(localCatalogue.ok, "Local service catalogue request failed");
      const { services } = await localCatalogue.json();
      assert.ok(services.some(({ slug, isActive }) => slug === "book-a-driver" && isActive !== false), "Book a Driver is missing from the local catalogue");
    }
    const failed = await Promise.all([...destinations].map(async link => {
      if (localCatalogue && link === "/applications/book-a-driver/") return null;
      const response = await fetch(new URL(link, origin), { signal: AbortSignal.timeout(15000) });
      await response.body?.cancel();
      return response.ok ? null : link + " returned HTTP " + response.status;
    }));
    assert.deepEqual(failed.filter(Boolean), [], "Broken article destinations");
  }
  await page.setJavaScriptEnabled(true);
  if (!live && process.argv.includes("--links")) {
    await page.goto(origin + "/applications/book-a-driver", { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".quick-child-grid button");
    const options = await page.$$eval(".quick-child-grid button strong", nodes => nodes.map(node => node.textContent));
    assert.deepEqual(options.sort(), ["Full-Day Driver Hire", "Hourly Driver Hire", "Outstation Driver Hire"]);
    assert.deepEqual(await page.$$eval('link[rel="canonical"]', nodes => nodes.map(node => node.href)), [site + "/applications/book-a-driver/"]);
    assert.equal(await page.$eval(".quick-booking-intro p", node => node.textContent), DRIVER_PLAN_INTRO);
    await page.waitForFunction(() => {
      const loader = document.getElementById("app-loader");
      return !loader || getComputedStyle(loader).pointerEvents === "none";
    });
    const usability = await page.evaluate(async () => {
      const options = [...document.querySelectorAll(".quick-child-grid button img")];
      await Promise.all(options.map(image => image.decode()));
      const navigation = performance.getEntriesByType("navigation")[0];
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        covers: options.filter(image => image.naturalWidth > 0).length,
        domReadyMs: Math.round(navigation.domContentLoadedEventEnd),
        optionsAndCoversMs: Math.round(performance.now()),
      };
    });
    assert.equal(usability.overflow, false);
    assert.equal(usability.covers, 3);
    console.error("Local catalogue navigation timing " + JSON.stringify(usability));
    console.error("Book a Driver catalogue passed the local mobile HTML and interactive checks.");
  }
  for (const [index, guide] of guides.entries()) {
    await page.goto(origin + "/blogs/" + guide.slug, { waitUntil: "domcontentloaded" });
    const cover = await page.$eval("article img", async image => {
      await image.decode();
      return { alt: image.alt, width: image.naturalWidth };
    });
    assert.equal(await page.$eval("h1", heading => heading.textContent), guide.title);
    assert.equal(cover.alt, guide.imageAlt);
    assert.ok(cover.width > 0);
    assert.deepEqual(await page.$$eval("link[rel=canonical]", links => links.map(link => link.href)), [site + "/blogs/" + guide.slug + "/"]);
    assert.equal(await page.$('script[type="module"]'), null);
    results[index].mobileWithJs = true;
  }
  if (measurePerformance) {
    await page.close();
    const { default: lighthouse } = await import("lighthouse");
    for (const result of results) {
      const run = await lighthouse(origin + "/blogs/" + result.slug, {
        port: Number(new URL(browser.wsEndpoint()).port),
        onlyCategories: ["performance"],
        logLevel: "error",
        disableStorageReset: true,
        blockedUrlPatterns: live ? undefined : ["https://*"],
      });
      const audits = run.lhr.audits;
      result.lab = {
        score: Math.round(run.lhr.categories.performance.score * 100),
        lcpMs: Math.round(audits["largest-contentful-paint"].numericValue),
        cls: Number(audits["cumulative-layout-shift"].numericValue.toFixed(3)),
        tbtMs: Math.round(audits["total-blocking-time"].numericValue),
      };
    }
  }
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser?.close();
  if (server.listening) await new Promise(done => server.close(done));
}
