import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
try {const page=await browser.newPage();await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
for(const route of ['/about','/contact','/login']) {
 await page.goto('http://127.0.0.1:5173'+route,{waitUntil:'networkidle2'});
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('#app-loader')).visibility==='hidden');
 await page.screenshot({path:`artifacts/customer-refresh/${route.split('/').filter(Boolean).join('-')}.png`});
 console.log('Captured',route);
}
}finally{await browser.close();}
