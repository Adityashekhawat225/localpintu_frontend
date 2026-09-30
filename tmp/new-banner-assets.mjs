import sharp from 'sharp';
const base='C:/Users/Admin/.codex/generated_images/01a0d744-ebff-7d70-860b-5ec0fe4f6ad9/';
for(const [src,name] of [['exec-91b571e5-c6e6-43e0-afb8-d9a1f05b3d3b.png','cleaning-expert'],['exec-fdfa42d4-cb1c-4dfd-81e5-123cf7ea0453.png','painting-visit']]) console.log(name,(await sharp(base+src).resize(600,800).webp({quality:80}).toFile('src/assets/spotlight/'+name+'.webp')).size);
