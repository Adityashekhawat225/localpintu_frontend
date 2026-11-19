import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const images = JSON.parse(await readFile(join(root, "src/data/blogImages.json"), "utf8"));
const targets = JSON.parse(await readFile(join(root, "src/data/blogSeoTargetsNov2026.json"), "utf8"));
const outputDir = join(root, "public/blog-images");
await mkdir(outputDir, { recursive: true });
const responsive = {};
for (const [slug, target] of Object.entries(targets)) responsive[slug] = true;
responsive["ro-installation"] = true;
let generated = 0;
for (const [slug, imagePath] of Object.entries(images)) {
  if (!imagePath.startsWith("/media/blogs/")) continue;
  const source = join(root, "public", imagePath.slice(1));
  try { await sharp(source).metadata(); } catch { continue; }
  responsive[slug] = true;
  for (const width of [480, 800, 1200]) {
    const output = join(outputDir, `${slug}-${width}.webp`);
    try { await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(output); generated++; }
    catch (error) { throw new Error(`Unable to optimize ${slug}: ${error.message}`); }
  }
}
await writeFile(join(root, "src/data/blogResponsiveImages.json"), JSON.stringify(responsive, null, 2) + "\n");
console.log(`Responsive image map prepared; generated ${generated} local WebP variants for curated blog images.`);
