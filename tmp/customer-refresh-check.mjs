import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
const browser = await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const page=await browser.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await mkdir('artifacts/customer-refresh',{recursive:true});
for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844],['small',320,740]]) {
 await page.setViewport({width,height,isMobile:width<761,hasTouch:width<761});
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle2'});
 await page.waitForSelector('.home-discovery');
 await new Promise(r=>setTimeout(r,3000));
 await page.screenshot({path:`artifacts/customer-refresh/${name}.png`,fullPage:false});
 console.log(name,await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,hero:document.querySelector('h1')?.textContent,logo:document.querySelector('.premium-logo img')?.getAttribute('src'),banner:document.querySelector('.spotlight-slide:not([hidden]) h2')?.textContent})));
}
await page.click('[aria-label="Next highlight"]');
console.log('next',await page.$eval('.spotlight-slide:not([hidden]) h2',e=>e.textContent));
await page.click('[aria-label="Show AC & appliance care"]');
console.log('dot',await page.$eval('.spotlight-slide:not([hidden]) h2',e=>e.textContent));
console.log('errors',JSON.stringify(errors));
await writeFile('artifacts/customer-refresh/browser-errors.json',JSON.stringify(errors));
await browser.close();
