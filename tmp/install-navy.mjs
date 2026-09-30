import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
const dir='artifacts/navy-clothing';
const entries=JSON.parse(await fs.readFile(`${dir}/report.json`,'utf8'));
for(const relative of ['Frontend/src/assets/spotlight/painting-worker-male.webp','Backend/public/catalog/generated/appliance-v2/washing-machine-installation.png'])entries.push({file:path.relative(process.cwd(),path.resolve('..',relative)),edited:`${dir}/edited/${relative}`,backup:`${dir}/originals/${relative}`});
for(const e of entries){
 const a=await sharp(e.backup).metadata(),b=await sharp(e.edited).metadata();
 if(a.width!==b.width||a.height!==b.height)throw Error(`Dimensions changed: ${e.file}`);
 if(!path.resolve(e.file).startsWith(path.resolve('..')+path.sep))throw Error('Outside workspace');
 await fs.copyFile(e.edited,e.file);
}
const baseline=JSON.parse(await fs.readFile(`${dir}/code-baseline.json`,'utf8'));
for(const [f,expected] of Object.entries(baseline))if(crypto.createHash('sha256').update(await fs.readFile(f)).digest('hex')!==expected)throw Error(`Code changed: ${f}`);
await fs.writeFile(`${dir}/installed.json`,JSON.stringify(entries.map(e=>e.file),null,2));
console.log(`Installed ${entries.length} clothing-only image edits. Dimensions preserved. All ${Object.keys(baseline).length} application code files unchanged.`);
