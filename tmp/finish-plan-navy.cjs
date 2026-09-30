const fs = require('node:fs');
const sharp = require('sharp');
const base = '../Backend/artifacts/plan-navy';
const groups = JSON.parse(fs.readFileSync(`${base}/groups.json`));
const blueBoxes = {
  4: [[.12,.25,.57,.98]],
  11: [[0,.30,.48,1]],
  12: [[0,.15,.65,.97]],
  13: [[.13,.3,.66,1]],
  14: [[.26,.27,.77,1]],
  15: [[0,.27,.64,1]],
  16: [[0,.25,.65,1]],
};
const clamp = n => Math.max(0, Math.min(1,n));
(async () => {
 fs.mkdirSync(`${base}/edited`,{recursive:true});
 const report=[];
 for(const item of groups){
  if(process.argv[2] && item.index !== Number(process.argv[2])) {
   report.push(JSON.parse(fs.readFileSync(`${base}/report.json`)).find(e=>e.id===item.id));
   continue;
  }
  const {data,info}=await sharp(`${base}/originals/${item.id}.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const pixels=info.width*info.height, weights=new Float32Array(pixels), seeds=new Uint8Array(pixels);
  const boxes=blueBoxes[item.index] || [[.04,.13,.70,.93]];
  for(let i=0;i<pixels;i++){
   const p=i*4,r=data[p],g=data[p+1],b=data[p+2];
   weights[i]=blueBoxes[item.index]
    ? clamp((b-g*1.35)/12)*clamp((g-r*1.12)/8)*clamp((b-r-16)/12)
    : clamp((b-g)/3)*clamp((r-g-r*.15)/5)*clamp((r-b*.7)/8);
   const x=(i%info.width)/info.width,y=Math.floor(i/info.width)/info.height;
   if(boxes.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b))seeds[i]=1;
  }
  const seen=new Uint8Array(pixels),selected=new Uint8Array(pixels),queue=new Int32Array(pixels);
  for(let start=0;start<pixels;start++){
   if(seen[start]||weights[start]===0)continue;
   let count=1,seedCount=0;queue[0]=start;seen[start]=1;
   for(let k=0;k<count;k++){
    const i=queue[k],x=i%info.width;seedCount+=seeds[i];
    for(const n of [x?i-1:-1,x<info.width-1?i+1:-1,i-info.width,i+info.width])
     if(n>=0&&n<pixels&&!seen[n]&&weights[n]>0){seen[n]=1;queue[count++]=n;}
   }
   if(count>=70 && seedCount/count>.55)for(let k=0;k<count;k++)selected[queue[k]]=1;
  }
  const out=Buffer.from(data);let changed=0;
  for(let i=0;i<pixels;i++){
   if(!selected[i])continue;
   const p=i*4,lum=.2126*data[p]+.7152*data[p+1]+.0722*data[p+2];
   const b=lum*1.17/(1+Math.max(0,lum-55)/65),target=[b*.49,b*.73,b];
   for(let c=0;c<3;c++)out[p+c]=Math.round(data[p+c]*(1-weights[i])+target[c]*weights[i]);
   changed++;
  }
  const dest=`${base}/edited/${item.id}.webp`;
  await sharp(out,{raw:{width:info.width,height:info.height,channels:4}}).webp({lossless:true}).toFile(dest);
  const decoded=await sharp(dest).ensureAlpha().raw().toBuffer();let outsideChanges=0;
  for(let i=0;i<pixels;i++)if(!selected[i])for(let c=0;c<4;c++)if(decoded[i*4+c]!==data[i*4+c])outsideChanges++;
  if(outsideChanges||!changed)throw Error(`Invalid correction: ${item.title}`);
  report.push({...item,width:info.width,height:info.height,changed,outsideChanges});
 }
 fs.writeFileSync(`${base}/report.json`,JSON.stringify(report,null,2));
 const tiles=[];
 for(let j=0;j<report.length;j++){
  const e=report[j],x=(j%4)*300,y=Math.floor(j/4)*215;
  tiles.push({input:await sharp(`${base}/edited/${e.id}.webp`).resize(295,185,{fit:'contain',background:'white'}).png().toBuffer(),left:x,top:y+25});
  tiles.push({input:Buffer.from(`<svg width="300" height="25"><text x="3" y="18" font-size="12">${e.index}: ${e.title}</text></svg>`),left:x,top:y});
 }
 await sharp({create:{width:1200,height:860,channels:3,background:'white'}}).composite(tiles).png().toFile(`${base}/after.png`);
 console.log(`Verified ${report.length} unique images; no pixel changes outside selected clothing areas.`);
})();
