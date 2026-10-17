// Start Vite on 127.0.0.1:5173. All API responses are fixtures; no writes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
const images = JSON.parse(fs.readFileSync(new URL('../src/data/planImages.json', import.meta.url)));
for (const item of Object.values(images)) {
  const bytes = fs.readFileSync(new URL(`../public${item.src}`, import.meta.url));
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.ok(bytes.length < 150000);
}
const [id, image] = Object.entries(images)[0];
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  for (const changed of [false, true]) {
    const page = await browser.newPage(); let imageRequests = 0;
    await page.evaluateOnNewDocument(() => {
      localStorage.clear();
      localStorage.setItem('localpintu-location', JSON.stringify({ version: 9, ownerKey: '', serviceAvailable: true, addressSource: 'manual', state: { _id: 'state' }, city: { _id: 'city' }, area: { _id: 'area' }, pincode: { _id: 'pin', code: '302019' } }));
    });
    await page.setRequestInterception(true);
    page.on('request', request => {
      const url = new URL(request.url());
      if (url.pathname.startsWith('/api/')) {
        if (url.pathname.endsWith('/image')) { imageRequests++; return request.abort(); }
        const body = {
          services: [{ _id: 's', title: 'Appliance Repair', slug: 'appliance-repair' }],
          serviceCategories: [{ _id: 'c', serviceId: 's', title: 'Washing Machine', slug: 'washing-machine' }],
          childServices: [{ _id: 'ch', categoryId: 'c', title: 'Repair', slug: 'repair' }],
          servicePlans: [{ _id: id, childServiceId: 'ch', title: 'Washing Machine Checkup', slug: 'checkup', price: 199, updatedAt: changed ? '2099-01-01T00:00:00.000Z' : image.version }],
          data: {}, products: [], states: [], cities: [], areas: [], pincodes: [],
        };
        return request.respond({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });
      }
      if (!request.url().startsWith('http://127.0.0.1:5173') && !request.url().startsWith('data:')) return request.abort();
      request.continue();
    });
    await page.goto('http://127.0.0.1:5173/applications/appliance-repair?category=washing-machine', { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => document.querySelector('.quick-plan-visual img')?.naturalWidth > 0);
    const src = await page.$eval('.quick-plan-visual img', element => element.getAttribute('src'));
    if (!changed) { assert.equal(src, image.src); assert.equal(imageRequests, 0); }
    else { assert.equal(imageRequests, 1); assert.notEqual(src, image.src); }
    await page.close();
  }
  console.log(`PASS: ${Object.keys(images).length} compact WebP images; no API image request for current artwork; changed Admin version uses live endpoint and visible fallback`);
} finally { await browser.close(); }
