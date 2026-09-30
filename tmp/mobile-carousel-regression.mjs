import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
try {
 const p=await browser.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:427,height:952,isMobile:true,hasTouch:true});
 await p.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle2'});await p.waitForFunction(()=>getComputedStyle(document.querySelector('#app-loader')).visibility==='hidden');
 const current=()=>p.$eval('.spotlight-slide:not([hidden])',e=>e.getAttribute('aria-label'));
 assert.equal(await p.$$eval('.spotlight-slide',es=>es.length),5);
 await p.tap('[aria-label="Show Plumbing & repairs"]');assert.equal(await current(),'3 of 5');await wait(3450);assert.equal(await current(),'4 of 5');console.log('PASS touch dot retains focus but autoplay advances');
 await p.tap('[aria-label="Next highlight"]');assert.equal(await current(),'5 of 5');await wait(3450);assert.equal(await current(),'1 of 5');console.log('PASS touch arrow and fifth-slide wraparound');
 const cdp=await p.createCDPSession();const box=await p.$eval('.spotlight-window',e=>{const r=e.getBoundingClientRect();return {x:r.x+150,y:r.y+70};});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x,y:box.y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:box.x-80,y:box.y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await current(),'2 of 5');await wait(3450);assert.equal(await current(),'3 of 5');console.log('PASS swipe then autoplay without blur or mouse move');
 await p.tap('[aria-label="Pause highlights"]');const paused=await current();await wait(3450);assert.equal(await current(),paused);await p.tap('[aria-label="Play highlights"]');await wait(3450);assert.notEqual(await current(),paused);console.log('PASS explicit pause/play');
 for(const label of ['Home cleaning','Painting & care']){await p.tap(`[aria-label="Show ${label}"]`);await wait(350);assert.equal(await p.$eval('.spotlight-slide:not([hidden]) img',e=>e.complete&&e.naturalWidth>0),true);await p.screenshot({path:`artifacts/customer-refresh/mobile-${label.split(' ')[0].toLowerCase()}.png`});}
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);const reduced=await current();await wait(3450);assert.equal(await current(),reduced);await p.tap('[aria-label="Next highlight"]');assert.notEqual(await current(),reduced);console.log('PASS reduced motion and manual navigation');
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);await p.setViewport({width:1440,height:1000,isMobile:false,hasTouch:false});await p.waitForSelector('.spotlight-slide:not([hidden])');await p.waitForFunction(()=>getComputedStyle(document.querySelector('#app-loader')).visibility==='hidden');await p.mouse.move(800,250);const hovered=await current();await wait(3450);assert.equal(await current(),hovered);await p.mouse.move(1,1);await wait(3450);assert.notEqual(await current(),hovered);console.log('PASS desktop hover pause and resume');
 await p.keyboard.press('Tab');await p.$eval('[aria-label="Next highlight"]',e=>e.focus());const focused=await current();await wait(3450);assert.equal(await current(),focused);console.log('PASS keyboard focus pause');
 assert.deepEqual(errors,[]);console.log('ALL CHECKS PASSED');
}finally{await browser.close();}
