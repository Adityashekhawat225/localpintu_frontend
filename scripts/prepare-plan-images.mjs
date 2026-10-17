// Snapshot public Admin artwork for fast first-party delivery. No database writes.
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const root = fileURLToPath(new URL('../', import.meta.url));
const api = 'https://api.localpintu.com/api';
const response = await fetch(`${api}/service-plans`, { signal: AbortSignal.timeout(30000) });
if (!response.ok) throw new Error(`Catalogue HTTP ${response.status}`);
const { servicePlans } = await response.json();
const plans = servicePlans.filter(plan => plan.isActive !== false);
await mkdir(`${root}public/media/plans`, { recursive: true });
const manifest = {};
let cursor = 0, originalBytes = 0, optimizedBytes = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (cursor < plans.length) {
    const plan = plans[cursor++];
    const image = await fetch(`${api}/service-plans/${plan._id}/image?v=${encodeURIComponent(plan.updatedAt || '')}`, { signal: AbortSignal.timeout(30000) });
    if (image.status === 404) { console.log(`No uploaded image: ${plan.slug}`); continue; }
    if (!image.ok) throw new Error(`${plan.slug}: image HTTP ${image.status}`);
    const input = Buffer.from(await image.arrayBuffer());
    const output = await sharp(input).rotate().resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true }).webp({ quality: 76 }).toBuffer();
    const hash = createHash('sha256').update(output).digest('hex').slice(0, 12);
    const src = `/media/plans/${hash}.webp`;
    await writeFile(`${root}public${src}`, output);
    manifest[plan._id] = { version: plan.updatedAt, src };
    originalBytes += input.length; optimizedBytes += output.length;
  }
}));
await writeFile(`${root}src/data/planImages.json`, JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ plans: Object.keys(manifest).length, originalBytes, optimizedBytes }));
