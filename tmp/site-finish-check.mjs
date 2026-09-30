import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const results=[];
try {
 await mkdir('artifacts/site-finish',{recursive:true});
 const p=await browser.newPage();await p.setRequestInterception(true);p.on('request',r=>/googletagmanager|google-analytics|doubleclick|googleadservices|google\.com\/ccm|google\.co\.in\/pagead/.test(r.url())?r.abort():r.continue());const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const paths=['/','/about','/contact','/blogs','/faqs','/privacy-policy','/cart','/login','/applications/appliance-repair'];
 for(const width of [390,1440]){
  await p.setViewport({width,height:width<761?844:1000,isMobile:width<761,hasTouch:width<761});
  for(const path of paths){
   await p.goto('http://127.0.0.1:5173'+path,{waitUntil:'networkidle2'});
   await p.waitForFunction(()=>!document.querySelector('#app-loader')||getComputedStyle(document.querySelector('#app-loader')).visibility==='hidden');
   if(path==='/'){
    for(let step=0;step<14;step++){await p.evaluate(()=>window.scrollBy({top:600,behavior:'instant'}));await wait(180);}
    await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await wait(500);
    assert.equal(await p.$('.services'),null,'Old service block must be removed');
    assert.ok(await p.$('#home-services'),'Service anchor remains available');
   }
   const data=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,title:document.querySelector('h1')?.textContent,canvas:getComputedStyle(document.querySelector('main')||document.body).backgroundColor,accent:getComputedStyle(document.querySelector('.customer-storefront')).getPropertyValue('--lp-secondary').trim()}));
   assert.equal(data.scroll<=data.width,true,`${path} overflow at ${width}`);
   assert.equal(data.accent,'#7651c9',`${path} legacy theme leaked`);
   const name=path==='/'?'home':path.slice(1).replaceAll('/','-');
   await p.screenshot({path:`artifacts/site-finish/${name}-${width}.png`,fullPage:path==='/'});
   results.push({path,...data});console.log(width,path,data.height);
  }
 }
 assert.deepEqual(errors,[]);await writeFile('artifacts/site-finish/report.json',JSON.stringify({results,errors},null,2));console.log('PASS: removed section, anchors, brand token, viewport widths, no JS errors across customer pages.');
}finally{await browser.close();}
