import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const page=await browser.newPage();let offline=false;let reads=0;
 await page.setRequestInterception(true);
 page.on('request',req=>{
  const url=new URL(req.url());
  if(url.pathname==='/cache-test')return req.respond({status:200,contentType:'text/html',body:'<main>Cache test</main>'});
  if(url.pathname.startsWith('/api/')){reads++;return req.respond({status:offline?500:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(offline?{message:'Unavailable'}:url.pathname.endsWith('/pricing-settings')?{data:{gstPercentage:18,pricingDisplayMode:'total_only'}}:{serviceCategories:[{_id:'category',title:'Appliance repair'}]})});}
  req.continue();
 });
 await page.goto('http://127.0.0.1:5173/cache-test');
 const results=await page.evaluate(async()=>{const api=await import('/src/services/api.js');return Promise.all([api.getServiceCategories(),api.getServiceCategories(),api.getPricingSettings(),api.getPricingSettings()]);});
 assert.equal(reads,2,'Concurrent consumers share requests');assert.equal(results[0][0]._id,'category');
 await page.evaluate(()=>{for(const key of Object.keys(sessionStorage)){const value=JSON.parse(sessionStorage.getItem(key));value.time=Date.now()-65000;sessionStorage.setItem(key,JSON.stringify(value));}});
 offline=true;await page.reload();
 const restored=await page.evaluate(async()=>{const api=await import('/src/services/api.js');return {settings:api.readPricingSettings(),categories:await api.getServiceCategories()};});
 assert.equal(restored.settings.gstPercentage,18);assert.equal(restored.categories[0]._id,'category');console.log('PASS shared requests and saved catalogue during temporary outage');
}finally{await browser.close();}
