import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
await mkdir('src/assets/spotlight',{recursive:true});
const root='C:/Users/Admin/.codex/generated_images/01a0d744-ebff-7d70-860b-5ec0fe4f6ad9/';
for (const [input,output] of [['exec-2092432d-59b7-4d43-a36b-13f104c728a0.png','appliance-expert'],['exec-67736505-8b14-41b7-a7c4-8a3372dffb3e.png','plumbing-visit']]) {
const info=await sharp(root+input).resize({width:600}).webp({quality:80}).toFile(`src/assets/spotlight/${output}.webp`);console.log(output,info.size);
}
await sharp('src/assets/premium/webp/service-electrician.webp').resize(600,800,{fit:'cover',position:'right'}).webp({quality:80}).toFile('src/assets/spotlight/electrician.webp');
