import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const dirs=['premium/webp','blog-premium','blog-premium/branded','service-catalog','service-catalog/generated','about-premium','spotlight','images'];
const files=[];
for(const dir of dirs) for(const f of await fs.readdir(`src/assets/${dir}`)) if(/\.(webp|png|jpg)$/.test(f)) files.push(`src/assets/${dir}/${f}`);
for(const f of await fs.readdir('../Backend/public/catalog/generated')) if(/\.(webp|png|jpg)$/.test(f)) files.push(`../Backend/public/catalog/generated/${f}`);
for(const dir of ['appliance-v2','chimney-v2'])for(const f of await fs.readdir(`../Backend/public/catalog/generated/${dir}`))if(/\.(webp|png|jpg)$/.test(f))files.push(`../Backend/public/catalog/generated/${dir}/${f}`);
await fs.mkdir('artifacts/navy-clothing',{recursive:true});
await fs.writeFile('artifacts/navy-clothing/inventory.json',JSON.stringify(files,null,2));
for(let start=0;start<files.length;start+=30){
 const cells=[];
 for(let i=start;i<Math.min(start+30,files.length);i++){
  const x=((i-start)%5)*260,y=Math.floor((i-start)/5)*175;
  cells.push({input:await sharp(files[i]).resize(254,140,{fit:'inside'}).extend({top:0,bottom:0,left:0,right:0}).toBuffer(),left:x,top:y+30});
  const label=`${i}: ${path.basename(files[i]).slice(0,34)}`;
  cells.push({input:Buffer.from(`<svg width="260" height="28"><rect width="260" height="28" fill="white"/><text x="2" y="18" font-size="12">${label}</text></svg>`),left:x,top:y});
 }
 await sharp({create:{width:1300,height:1050,channels:3,background:'white'}}).composite(cells).jpeg({quality:85}).toFile(`artifacts/navy-clothing/audit-${start}.jpg`);
}
console.log(files.length);
