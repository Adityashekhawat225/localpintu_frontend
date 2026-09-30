import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const root=path.resolve('..');
const work='artifacts/navy-clothing';
const files=JSON.parse(await fs.readFile(`${work}/inventory.json`,'utf8'));
// Per-photo clothing search regions, in thousandths of the original dimensions.
// Colour selection within these regions excludes skin, gold embroidery and scenery.
const regions={
 3:[[560,220,800,1000]],6:[[600,200,855,1000]],7:[[215,150,685,1000]],9:[[440,250,830,1000]],11:[[230,210,650,870]],
 33:[[45,180,660,1000]],34:[[80,180,435,1000]],35:[[450,200,755,1000]],
 55:[[475,340,850,1000]],56:[[290,250,610,1000]],57:[[405,160,670,1000]],58:[[175,120,465,1000]],59:[[420,140,625,1000]],
 60:[[510,210,700,900]],61:[[310,320,540,940]],62:[[200,235,480,1000]],63:[[410,255,760,1000]],64:[[245,405,555,860]],
 65:[[130,190,375,990]],66:[[240,335,570,1000]],67:[[595,210,860,1000]],68:[[400,195,655,1000]],69:[[300,220,770,1000]],
 70:[[215,290,710,1000]],71:[[75,235,550,1000]],72:[[280,285,770,1000]],73:[[175,265,650,985]],74:[[420,265,750,1000]],
 75:[[50,245,480,975]],76:[[205,370,600,1000]],77:[[220,265,585,1000]],78:[[260,365,580,1000]],79:[[265,255,755,1000]],
 80:[[250,250,590,1000]],81:[[150,230,460,1000]],82:[[210,315,630,810]],83:[[320,340,590,940]],84:[[175,195,555,1000]],
 85:[[250,215,725,1000]],86:[[355,320,695,1000]],87:[[145,240,645,1000]],88:[[0,195,510,1000]],
 89:[[310,310,640,810]],90:[[350,135,569,347]],91:[[400,285,625,760]],92:[[575,390,900,1000]],
 93:[[267,190,360,490],[588,162,684,465]],94:[[315,190,490,990]],96:[[250,365,545,950]],102:[[0,0,1000,1000]],
 106:[[118,280,360,1000]],108:[[410,320,740,1000]],
 110:[[120,290,860,660]],111:[[210,230,885,765]],113:[[300,360,960,960]],
 131:[[230,185,495,680]],133:[[60,210,570,720]],135:[[115,230,650,750]],136:[[110,250,430,790]],
 137:[[90,225,455,855]],138:[[70,240,530,910]],140:[[60,270,370,750]],142:[[0,180,545,690]],
 143:[[60,260,525,810]],144:[[90,270,565,820]],145:[[75,290,490,750]],146:[[100,260,465,910]],
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// Extend only a colour-connected garment beyond its seed region, so sleeves,
// collars and knees cannot be clipped at rectangular search boundaries.
delete regions[110];delete regions[111];delete regions[113];
const reports=[];
const only=process.argv[2]?.split(',').map(Number);
for(const [id,boxes] of Object.entries(regions)){
 if(only&&!only.includes(+id))continue;
 const file=files[+id],relative=path.relative(root,path.resolve(file)).replaceAll('\\','/');
 const backup=`${work}/originals/${relative}`;
 await fs.mkdir(path.dirname(backup),{recursive:true});
 try{await fs.copyFile(file,backup,fs.constants.COPYFILE_EXCL);}catch(e){if(e.code!=='EEXIST')throw e;}
 const {data,info}=await sharp(backup).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const out=Buffer.from(data),mask=Buffer.alloc(info.width*info.height);let changed=0;
 const weights=new Float32Array(info.width*info.height),seeds=new Uint8Array(weights.length);
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
  const nx=x/info.width*1000,ny=y/info.height*1000;
  const p=(y*info.width+x)*4,r=data[p],g=data[p+1],b=data[p+2];
  // Burgundy/violet cloth, with a soft chroma edge; warm skin/gold has G > B.
  const strength=clamp((b-g*(+id===106?.93:1))/3)*clamp((r-g-(+id===90?2:r*.15))/5)*clamp((r-b*.70)/8);
  if(strength<=0||data[p+3]===0)continue;
  weights[p/4]=strength;
  if(boxes.some(([l,t,r,b])=>nx>=l&&nx<=r&&ny>=t&&ny<=b))seeds[p/4]=1;
 }
 const visited=new Uint8Array(weights.length),queue=new Int32Array(weights.length),selected=new Uint8Array(weights.length);
 for(let start=0;start<weights.length;start++){
  if(visited[start]||!weights[start])continue;
  let count=1,seedCount=0;queue[0]=start;visited[start]=1;
  for(let k=0;k<count;k++){
   const i=queue[k];seedCount+=seeds[i];const x=i%info.width;
   for(const n of [x?i-1:-1,x<info.width-1?i+1:-1,i-info.width,i+info.width])if(n>=0&&n<weights.length&&!visited[n]&&weights[n]){visited[n]=1;queue[count++]=n;}
  }
  if(count>=40&&seedCount>=count*.22)for(let k=0;k<count;k++)selected[queue[k]]=1;
 }
 for(let i=0;i<weights.length;i++){
  if(!selected[i])continue;
  if([90,93].includes(+id)&&!seeds[i])continue;
  const p=i*4,r=data[p],g=data[p+1],b=data[p+2],strength=weights[i];
  const luminance=.2126*r+.7152*g+.0722*b;
  const blue=luminance*1.17/(1+Math.max(0,luminance-55)/65);
  const target=[blue*.49,blue*.73,blue];
  let differs=false;
  for(let c=0;c<3;c++){out[p+c]=Math.round(data[p+c]*(1-strength)+target[c]*strength);if(out[p+c]!==data[p+c])differs=true;}
  if(differs){changed++;mask[i]=255;}
 }
 const dest=`${work}/edited/${relative}`;
 await fs.mkdir(path.dirname(dest),{recursive:true});
 const encoder=sharp(out,{raw:{width:info.width,height:info.height,channels:4}});
 if(file.endsWith('.png'))await encoder.png().toFile(dest);else await encoder.webp({lossless:true,effort:1}).toFile(dest);
 // Validate decoded pixels outside the actual clothing mask and image dimensions.
 const decoded=await sharp(dest).ensureAlpha().raw().toBuffer();let outsideChanges=0;
 for(let p=0;p<data.length;p+=4)if(!mask[p/4]&&[0,1,2,3].some(c=>decoded[p+c]!==data[p+c]))outsideChanges++;
 if(outsideChanges)throw new Error(`${file}: ${outsideChanges} pixels changed outside mask`);
 reports.push({id:+id,file,edited:dest,backup,width:info.width,height:info.height,changed,outsideChanges});
}
if(only){const previous=JSON.parse(await fs.readFile(`${work}/report.json`,'utf8'));reports.push(...previous.filter(p=>!only.includes(p.id)));reports.sort((a,b)=>a.id-b.id);}
await fs.writeFile(`${work}/report.json`,JSON.stringify(reports,null,2));
for(let start=0;start<reports.length;start+=24){
 const tiles=[];
 for(let j=start;j<Math.min(start+24,reports.length);j++){
  const entry=reports[j],x=((j-start)%4)*300,y=Math.floor((j-start)/4)*190;
  tiles.push({input:await sharp(entry.edited).resize(295,160,{fit:'inside'}).toBuffer(),left:x,top:y+25});
  tiles.push({input:Buffer.from(`<svg width="300" height="24"><text x="3" y="18" font-size="14">${entry.id}: ${path.basename(entry.file).slice(0,30)}</text></svg>`),left:x,top:y});
 }
 await sharp({create:{width:1200,height:1140,channels:3,background:'white'}}).composite(tiles).jpeg({quality:90}).toFile(`${work}/preview-${start}.jpg`);
}
console.log(JSON.stringify({photos:reports.length,changedPixels:reports.reduce((n,r)=>n+r.changed,0),outsideMaskChanges:0}));
