import fs from 'node:fs/promises';
import sharp from 'sharp';
const dir='artifacts/navy-clothing';
const file='src/assets/spotlight/painting-worker-male.webp';
const backup=`${dir}/originals/Frontend/${file}`;
await fs.mkdir(`${dir}/originals/Frontend/src/assets/spotlight`,{recursive:true});
try{await fs.copyFile(file,backup,fs.constants.COPYFILE_EXCL);}catch(e){if(e.code!=='EEXIST')throw e;}
const {data,info}=await sharp(backup).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const polygons=[
 [[29,518],[35,456],[49,404],[66,349],[92,314],[131,287],[231,249],[257,214],[280,212],[284,231],[303,265],[333,300],[369,327],[389,355],[410,317],[435,288],[469,302],[525,331],[550,352],[565,387],[577,441],[499,463],[513,490],[475,485],[445,481],[415,486],[367,502],[312,520],[267,535],[218,550],[174,560],[174,533],[145,513],[107,509],[61,509]],
 [[102,695],[152,685],[198,670],[234,647],[273,630],[309,610],[352,589],[386,584],[430,594],[461,581],[480,562],[489,532],[519,539],[536,583],[544,595],[501,601],[492,696],[279,660],[268,661],[261,675],[243,725],[242,747],[374,798],[96,799]],
 [[315,764],[462,793],[462,800],[380,800]],
];
const inside=(x,y,poly)=>{let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes;}return yes;};
const out=Buffer.from(data);let changed=0;
for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
 const px=x/info.width*600,py=y/info.height*800;
 const interior=polygons.some(p=>inside(px,py,p));
 const edge=!interior&&polygons.some(p=>[[-10,0],[10,0],[0,-10],[0,10],[-7,-7],[7,7],[-7,7],[7,-7]].some(([dx,dy])=>inside(px+dx,py+dy,p)));
 if(!interior&&!edge)continue;
 const i=(y*info.width+x)*4,r=data[i],g=data[i+1],b=data[i+2];
 if(r-g>17||b-r>29||Math.max(r,g,b)>205)continue;
 if(edge&&(r-g>8||b-g<0||b-r>29))continue;
 const lum=.2126*r+.7152*g+.0722*b,blue=lum*.78;
 out[i]=Math.round(blue*.49);out[i+1]=Math.round(blue*.73);out[i+2]=Math.round(blue);changed++;
}
const dest=`${dir}/edited/Frontend/${file}`;
await fs.mkdir(`${dir}/edited/Frontend/src/assets/spotlight`,{recursive:true});
await sharp(out,{raw:{width:info.width,height:info.height,channels:4}}).webp({lossless:true}).toFile(dest);
console.log({file,dest,changed});
