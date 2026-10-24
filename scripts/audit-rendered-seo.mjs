// Isolated local Chromium/CDP audit; never submits forms or places bookings.
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.SEO_AUDIT_BASE || 'http://127.0.0.1:4176';
const output = process.env.SEO_AUDIT_OUTPUT || 'reports/seo-phase3-2026-10-24/rendered-before.json';
const version = await (await fetch('http://127.0.0.1:9234/json/version')).json();
async function connection(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve); socket.addEventListener('error', reject); });
  let sequence = 0; const pending = new Map();
  socket.addEventListener('message', ({data}) => { const message = JSON.parse(data); if(pending.has(message.id)){ const {resolve,reject,timer}=pending.get(message.id);clearTimeout(timer);pending.delete(message.id);if(message.error)reject(Error(message.error.message));else resolve(message.result); }});
  return { close:()=>socket.close(), send:(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;const timer=setTimeout(()=>{pending.delete(id);reject(Error(`CDP timeout: ${method}`));},15000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));}) };
}
const browser = await connection(version.webSocketDebuggerUrl);
const {targetId} = await browser.send('Target.createTarget',{url:'about:blank'});
const targets = await (await fetch('http://127.0.0.1:9234/json/list')).json();
const page = await connection(targets.find(target=>target.id===targetId).webSocketDebuggerUrl);
const results=[];
const inspect = `(()=>({url:location.href,titles:[...document.querySelectorAll('head title')].map(x=>x.textContent),descriptions:[...document.querySelectorAll('meta[name="description"]')].map(x=>x.content),canonicals:[...document.querySelectorAll('link[rel="canonical"]')].map(x=>x.href),robots:[...document.querySelectorAll('meta[name="robots"],meta[name="googlebot"],meta[name="bingbot"]')].map(x=>({name:x.name,content:x.content})),h1:[...document.querySelectorAll('h1')].map(x=>x.textContent),headings:[...document.querySelectorAll('h1,h2,h3')].map(x=>({tag:x.tagName,text:x.textContent})),schemas:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>{try{return JSON.parse(x.textContent)}catch{return {invalid:true}}}),links:[...document.querySelectorAll('a[href]')].map(x=>({href:x.getAttribute('href'),text:x.textContent.trim()})),viewport:document.querySelector('meta[name="viewport"]')?.content,bodyWidth:document.body.scrollWidth,viewportWidth:innerWidth,bodyTextLength:document.body.innerText.length,body:document.body.innerText,buttons:[...document.querySelectorAll('button')].map(x=>x.textContent.trim()),analyticsScripts:[...document.scripts].filter(x=>/googletagmanager/.test(x.src)).map(x=>x.src)}))()`;
try {
  await page.send('Runtime.enable');await page.send('Page.enable');await page.send('Network.enable');
  await page.send('Network.setBlockedURLs',{urls:['*googletagmanager.com*','*google-analytics.com*','*googleadservices.com*','*doubleclick.net*']});
  for(const mobile of [false,true]) {
    await page.send('Emulation.setDeviceMetricsOverride',{width:mobile?390:1365,height:mobile?844:900,deviceScaleFactor:1,mobile});
    const paths=mobile?['/','/applications/appliance-repair?category=washing-machine','/blogs/ac-service-vs-repair-jaipur']:['/about','/ABOUT','/about/','/about?utm_source=audit','/applications/appliance-repair','/applications/home-repair','/applications/appliance-repair?category=washing-machine','/blogs','/blogs/ac-service-vs-repair-jaipur','/seo-missing-phase3','/cart?utm_source=seo-audit'];
    for(const path of paths){
      await page.send('Page.navigate',{url:base+path});
      await new Promise(resolve=>setTimeout(resolve,4500));
      const value=await page.send('Runtime.evaluate',{expression:inspect,returnByValue:true});
      results.push({path,mobile,...value.result.value});
      console.log(JSON.stringify({path,mobile,titles:value.result.value?.titles,canonicals:value.result.value?.canonicals,h1:value.result.value?.h1}));
    }
  }
  for (const destination of ['/about', '/blogs', '/contact']) {
    await page.send('Runtime.evaluate',{expression:`document.querySelector('a[href="${destination}"]')?.click()`});
    await new Promise(resolve=>setTimeout(resolve,2000));
    const value=await page.send('Runtime.evaluate',{expression:inspect,returnByValue:true});
    results.push({path:`SPA to ${destination}`,mobile:true,...value.result.value});
  }
  await writeFile(output,JSON.stringify({checkedAt:new Date().toISOString(),base,analyticsRequestsBlockedForAudit:true,pages:results},null,2));
  if (process.env.SEO_ASSERT === '1') {
    for (const result of results) {
      assert.equal(result.titles.length,1,result.path+' title');
      assert.equal(result.canonicals.length,1,result.path+' canonical');
      assert.equal(result.descriptions.length,1,result.path+' description');
      assert.ok(!result.schemas.some(schema=>schema.invalid),result.path+' JSON-LD');
      if(result.path.includes('cart')||result.path.includes('seo-missing')) assert.ok(result.robots.every(tag=>tag.content.includes('noindex')),result.path+' noindex');
      if(result.path==='/ABOUT') assert.equal(result.canonicals[0],'https://localpintu.com/about');
      assert.ok(!JSON.stringify(result.schemas).includes('SearchAction'),result.path+' unsupported search schema');
    }
    console.log(`PASS: ${results.length} desktop/mobile/navigation cases have one title, description and canonical; schema/private-route checks passed.`);
  }
} finally {await browser.send('Target.closeTarget',{targetId});page.close();browser.close();}
