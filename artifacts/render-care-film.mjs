import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const photos=await Promise.all(['../src/assets/premium/webp/service-plumbing.webp','../src/assets/blog-premium/localpintu-appliance-editorial.optimized.webp','../src/assets/blog-premium/air-conditioner-repair-services-start-from-199.webp','../src/assets/spotlight/painting-worker-male.webp'].map(async path=>'data:image/webp;base64,'+(await readFile(new URL(path, import.meta.url))).toString('base64')));
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try {
 const page=await browser.newPage();await page.setViewport({width:960,height:600,deviceScaleFactor:1});
 const result=await page.evaluate(async ({photos})=>{
  const load=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});
  const images=await Promise.all(photos.map(load));
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=600;document.body.append(canvas);const ctx=canvas.getContext('2d');
  const scene=document.createElement('canvas');scene.width=960;scene.height=600;const c=scene.getContext('2d');
  const cards=[['EVERYDAY REPAIRS','Little fixes.','Lighter days.','Help for the things that make a home.','#fff5e9'],['HOME CLEANING','Fresh space.','Fresh start.','A little care for your everyday surroundings.','#fff5e9'],['APPLIANCE CARE','Skilled hands.','Easy living.','Expert help, right at your doorstep.','#fff5e9'],['PAINTING & CARE','New colour.','New energy.','Make more room for the life you love.','#fff5e9']];
  const cover=(im,x,y,w,h,z)=>{const scale=Math.max(w/im.width,h/im.height)*z;const dw=im.width*scale,dh=im.height*scale;c.drawImage(im,x+(w-dw)/2,y+(h-dh)*.34,dw,dh);};
  function drawScene(index,progress,alpha=1){
   const [tag,a,b,desc,bg]=cards[index];c.fillStyle=bg;c.fillRect(0,0,960,600);
   c.save();c.beginPath();c.rect(395,0,565,600);c.clip();cover(images[index],395,0,565,600,1+progress*.035);c.restore();
   const grad=c.createLinearGradient(350,0,445,0);grad.addColorStop(0,bg);grad.addColorStop(1,bg+'00');c.fillStyle=grad;c.fillRect(350,0,95,600);
   c.fillStyle='#e87532';c.font='600 12px Arial';c.fillText(tag,40,177);
   c.fillStyle='#14233d';c.font='600 43px Arial';c.fillText(a,38,243);c.fillStyle='#e87532';c.fillText(b,38,296);
   c.fillStyle='#706879';c.font='16px Arial';const words=desc.split(' ');let line='',y=343;for(const word of words){const test=line+word+' ';if(c.measureText(test).width>305){c.fillText(line,40,y);line=word+' ';y+=25;}else line=test;}c.fillText(line,40,y);
   c.fillStyle='#14233d';c.font='600 12px Arial';c.fillText('LOCAL EXPERTS. EVERYDAY CARE.',40,513);
   for(let i=0;i<4;i++){c.fillStyle=i===index?'#e87532':'#e8c5a8';c.beginPath();c.roundRect(40+i*28,539,i===index?22:16,3,2);c.fill();}
   ctx.globalAlpha=alpha;ctx.drawImage(scene,0,0);ctx.globalAlpha=1;
  }
  drawScene(0,0);const poster=canvas.toDataURL('image/png').split(',')[1];
  const mime=['video/mp4;codecs=avc1.42001E','video/mp4','video/webm;codecs=vp9'].find(type=>MediaRecorder.isTypeSupported(type));if(!mime)throw Error('No supported recording codec');
  const stream=canvas.captureStream(24),rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:1300000});const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  const stopped=new Promise((resolve,reject)=>{rec.onstop=resolve;rec.onerror=reject;});rec.start();const started=performance.now();
  await new Promise(resolve=>{const tick=()=>{const t=Math.min((performance.now()-started)/1000,15);const index=Math.min(Math.floor(t/3.75),3),local=(t-index*3.75)/3.75;drawScene(index,local);if(local>.86&&index<3)drawScene(index+1,0,(local-.86)/.14);if(t<15)requestAnimationFrame(tick);else resolve();};tick();});
  rec.stop();await stopped;stream.getTracks().forEach(track=>track.stop());
  const blob=new Blob(chunks,{type:mime});const base64=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(blob);});return {base64,poster,mime};
 },{photos});
 await mkdir('public/media',{recursive:true});const ext=result.mime.includes('mp4')?'mp4':'webm';await writeFile(`public/media/localpintu-care-film.${ext}`,Buffer.from(result.base64,'base64'));await sharp(Buffer.from(result.poster,'base64')).webp({quality:84}).toFile('public/media/localpintu-care-film-poster.webp');console.log('Saved film:',ext,'bytes',Buffer.from(result.base64,'base64').length);
}finally{await browser.close();}
