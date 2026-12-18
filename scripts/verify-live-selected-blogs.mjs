import puppeteer from "puppeteer-core";
const urls = [
  "https://localpintu.com/blogs/washing-machine-drum-repair/",
  "https://localpintu.com/blogs/fridge-repair-in-jaipur-condensation/"
];
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const rows = [];
try {
  const page = await browser.newPage();
  for (const url of urls) {
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForSelector(".premium-header", { timeout: 15000 });
    await page.waitForSelector(".blog-detail-article", { timeout: 15000 });
    await page.waitForSelector(".site-footer", { timeout: 15000 });
    const result = await page.evaluate(() => ({
      title: document.querySelector(".blog-detail-article h1")?.textContent.trim() || "",
      header: Boolean(document.querySelector(".premium-header")),
      article: Boolean(document.querySelector(".blog-detail-article")),
      cta: Boolean(document.querySelector(".blog-detail-cta")),
      footer: Boolean(document.querySelector(".site-footer")),
      floatingContact: Boolean(document.querySelector(".blog-floating-contact")),
      logo: Boolean(document.querySelector(".premium-logo img")),
      canonical: document.querySelector('link[rel="canonical"]')?.href || ""
    }));
    rows.push({ url, status: response.status(), ...result, passed: response.status() === 200 && Object.values(result).every(value => value === true || typeof value === "string") });
  }
} finally { await browser.close(); }
console.log(JSON.stringify(rows, null, 2));
