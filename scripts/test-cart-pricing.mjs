import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 for(const scenario of ['slow-settings','slow-plans','settings-error']) {
  const page=await browser.newPage(); let release; const gate=new Promise(resolve=>{release=resolve});
  await page.evaluateOnNewDocument(()=>localStorage.setItem('localpintu-cart-v1',JSON.stringify([{planId:'plan',planTitle:'Window AC Installation',price:649,customerPrice:649,platformFee:5,quantity:1}])));
  await page.setRequestInterception(true);
  page.on('request',async request=>{
   const url=new URL(request.url());
   if(url.pathname.startsWith('/api/')) {
    let status=200;let body={data:{},servicePlans:[],services:[],serviceCategories:[],childServices:[],products:[],offers:[]};
    if(url.pathname.endsWith('/pricing-settings')) {if(scenario!=='slow-plans')await gate; if(scenario==='settings-error'){status=500;body={message:'Settings unavailable'};}else body={data:{gstEnabled:true,gstPercentage:18,platformFeeEnabled:true,pricingDisplayMode:'total_only',gstCalculationBase:'subtotal_plus_platform_fee',roundingMode:'floor_rupee'}};}
    if(url.pathname.endsWith('/service-plans')) {if(scenario==='slow-plans')await gate;body={servicePlans:[{_id:'plan',price:649,platformFee:28.5,customerPrice:799}]};}
    return request.respond({status,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(body)}).catch(()=>{});
   }
   if(url.origin!=='http://127.0.0.1:5173')return request.abort();
   request.continue();
  });
  await page.goto('http://127.0.0.1:5173/cart',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.body.textContent.includes('Verifying your total'));
  assert.equal(await page.$('.cart-item-price'),null,'No provisional price before both responses');
  assert.equal(await page.$('a[href="/checkout"]'),null,'Cannot proceed with unverified price');
  release();
  if(scenario==='settings-error') {await page.waitForFunction(()=>document.body.textContent.includes('Unable to verify prices'));assert.equal(await page.$('.cart-item-price'),null);}
  else {await page.waitForSelector('.cart-item-price');assert.match(await page.$eval('.cart-item-price',el=>el.textContent),/799/);assert.match(await page.$eval('.grand-total',el=>el.textContent),/799/);assert.doesNotMatch(await page.$eval('.cart-layout',el=>el.textContent),/649/);}
  console.log('PASS',scenario);await page.close();
 }
}finally{await browser.close();}
