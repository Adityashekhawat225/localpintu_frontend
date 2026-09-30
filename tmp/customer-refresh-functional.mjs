import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
try {
const page=await browser.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle2'});
await page.waitForSelector('.service-spotlight');await new Promise(r=>setTimeout(r,2500));
await page.click('[aria-label="Pause highlights"]');
await page.click('[aria-label="Show AC & appliance care"]');
await page.screenshot({path:'artifacts/customer-refresh/mobile.png'});
const title=()=>page.$eval('.spotlight-slide:not([hidden]) h2',e=>e.textContent);
const first=await title();await page.click('[aria-label="Next highlight"]');assert.notEqual(await title(),first);
await page.click('[aria-label="Previous highlight"]');assert.equal(await title(),first);
await page.click('[aria-label="Show Plumbing & repairs"]');assert.match(await title(),/dripping/);
await page.click('[aria-label="Play highlights"]');await page.mouse.move(1,1);await page.evaluate(()=>document.activeElement?.blur());await new Promise(r=>setTimeout(r,5800));assert.notEqual(await title(),'Less dripping.\nMore living.');
await page.$eval('.home-how-link',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await new Promise(r=>setTimeout(r,400));await page.click('.home-how-link');await page.waitForSelector('[aria-labelledby="how-title"]');await page.keyboard.press('Escape');await page.waitForSelector('[aria-labelledby="how-title"]',{hidden:true});
await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await page.reload({waitUntil:'networkidle2'});await page.waitForSelector('.spotlight-slide');const reduced=await title();await new Promise(r=>setTimeout(r,5800));assert.equal(await title(),reduced);assert.equal(await page.$('[aria-label="Pause highlights"]'),null);
for(const width of [320,768,1024,1440]) {
 await page.setViewport({width,height:1000,isMobile:width<761,hasTouch:width<761});await new Promise(r=>setTimeout(r,350));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`overflow ${width}`);
 if(width===1440) await page.screenshot({path:'artifacts/customer-refresh/desktop.png'});
}
for(const route of ['/about','/contact','/cart','/login','/applications/appliance-repair','/privacy-policy']) {
 await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await page.goto('http://127.0.0.1:5173'+route,{waitUntil:'networkidle2'});await new Promise(r=>setTimeout(r,3500));
 const check=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,title:document.querySelector('h1')?.textContent,background:getComputedStyle(document.querySelector('main')||document.body).backgroundColor}));
 console.log(route,JSON.stringify(check));assert.equal(check.scroll<=check.width,true,`overflow ${route}`);
 await page.screenshot({path:`artifacts/customer-refresh/${route.split('/').filter(Boolean).join('-')}.png`});
}
assert.deepEqual(errors,[]);console.log('PASS: carousel controls, autoplay, reduced motion, modal close, four viewports and six customer routes.');
} finally {await browser.close();}
