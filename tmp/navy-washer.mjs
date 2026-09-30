import fs from 'node:fs/promises';
import sharp from 'sharp';
const file='../Backend/public/catalog/generated/appliance-v2/washing-machine-installation.png';
const relative='Backend/public/catalog/generated/appliance-v2/washing-machine-installation.png';
const dir='artifacts/navy-clothing';
const backup=`${dir}/originals/${relative}`,dest=`${dir}/edited/${relative}`;
await fs.mkdir(`${dir}/originals/Backend/public/catalog/generated/appliance-v2`,{recursive:true});
await fs.mkdir(`${dir}/edited/Backend/public/catalog/generated/appliance-v2`,{recursive:true});
try{await fs.copyFile(file,backup,fs.constants.COPYFILE_EXCL);}catch(e){if(e.code!=='EEXIST')throw e;}
const {data,info}=await sharp(backup).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const poly=[[316,311],[292,344],[260,353],[219,396],[173,461],[134,561],[114,617],[93,662],[72,743],[54,800],[57,858],[70,909],[91,935],[116,955],[153,969],[192,967],[225,950],[242,943],[222,979],[258,1020],[270,1051],[305,1064],[343,1064],[373,1055],[378,1036],[408,1012],[452,1003],[491,981],[519,950],[540,916],[550,879],[577,826],[597,785],[604,763],[600,745],[588,728],[569,716],[549,711],[573,697],[582,676],[584,650],[581,637],[528,629],[472,620],[476,610],[515,622],[540,626],[554,592],[572,555],[550,543],[515,534],[489,521],[471,502],[447,467],[441,426],[416,402],[408,429],[386,400],[363,373],[338,338]];
function inside(x,y){let ok=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)ok=!ok;}return ok;}
const out=Buffer.from(data);let changed=0;
for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
 const px=x/info.width*1254,py=y/info.height*1254;
 const interior=inside(px,py);
 const edge=!interior&&[[12,0],[-12,0],[0,12],[0,-12]].some(([dx,dy])=>inside(px+dx,py+dy));
 if(!interior&&!edge)continue;
 const i=(y*info.width+x)*4,r=data[i],g=data[i+1],b=data[i+2];
 if(r>g+5||r>b+2)continue;
 if(edge&&(b-r<8||b-g<5))continue;
 const lum=.2126*r+.7152*g+.0722*b,blue=lum*.68;
 out[i]=Math.round(blue*.49);out[i+1]=Math.round(blue*.73);out[i+2]=Math.round(blue);changed++;
}
await sharp(out,{raw:{width:info.width,height:info.height,channels:4}}).png().toFile(dest);
console.log({file,dest,changed});
