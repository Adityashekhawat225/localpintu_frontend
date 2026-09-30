import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import config from '../vite.config.js';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const dir='artifacts/navy-clothing';
const server=await createServer({...config,configFile:false,plugins:config.plugins.filter(p=>p.name!=='visualizer'),server:{...config.server,host:'127.0.0.1',port:5187,strictPort:true}});
await server.listen();
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage();await page.setViewport({width:1440,height:1000});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5187/',{waitUntil:'networkidle2'});
 await page.screenshot({path:`${dir}/home-desktop.png`,fullPage:true});
 const video=await page.evaluate(async()=>{
  const v=document.createElement('video');v.src='/media/localpintu-care-film.mp4';v.muted=true;document.body.append(v);
  await new Promise((resolve,reject)=>{v.onloadeddata=resolve;v.onerror=()=>reject(Error('Video decode failed'));});
  const data={duration:v.duration,width:v.videoWidth,height:v.videoHeight};
  v.currentTime=5;await new Promise(resolve=>v.onseeked=resolve);
  const canvas=document.createElement('canvas');canvas.width=v.videoWidth;canvas.height=v.videoHeight;canvas.getContext('2d').drawImage(v,0,0);
  data.frame=canvas.toDataURL('image/png').split(',')[1];
  await v.play();data.playing=!v.paused;v.pause();data.paused=v.paused;v.remove();return data;
 });
 await fs.writeFile(`${dir}/video-navy-frame.png`,Buffer.from(video.frame,'base64'));delete video.frame;
 if(!video.playing||!video.paused||video.width!==960||video.height!==600||video.duration<14||video.duration>17)throw Error(`Video verification failed: ${JSON.stringify(video)}`);
 await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
 await page.screenshot({path:`${dir}/home-mobile.png`,fullPage:true});
 const baseline=JSON.parse(await fs.readFile(`${dir}/code-baseline.json`,'utf8'));
 const changed=[];for(const [file,hash] of Object.entries(baseline))if(crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex')!==hash)changed.push(file);
 if(changed.length)throw Error(`Application code changed: ${changed.join(', ')}`);
 const report={video,applicationCodeFilesUnchanged:Object.keys(baseline).length,pageErrors:errors};
 await fs.writeFile(`${dir}/verification.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser.close();await server.close();}
