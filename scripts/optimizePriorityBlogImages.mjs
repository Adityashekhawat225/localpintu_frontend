import { readFile, mkdir } from "node:fs/promises";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const targets = JSON.parse(await readFile(join(root, "src/data/blogSeoTargetsNov2026.json"), "utf8"));
const curated = JSON.parse(await readFile(join(root, "src/data/blogImages.json"), "utf8"));
const outputDir = join(root, "public/blog-images");
await mkdir(outputDir, { recursive: true });
const report = [];

for (const [slug, target] of [["ro-installation", { oldSlug: "ro-installation" }], ...Object.entries(targets)]) {
  const curatedPath = curated[target.oldSlug];
  let input = slug === "ro-installation" ? join(root, "src/assets/blog-premium/ro-installation.webp") : curatedPath?.startsWith("/media/blogs/") ? join(root, "public", curatedPath.slice(1)) : null;
  if (!input) input = join(root, "src/assets/blog-premium/best-water-purifier-repair-service-in-jaipur.webp");
  const inputMeta = await sharp(input).metadata();
  const variants = [];
  for (const width of [480, 800, 1200]) {
    const output = join(outputDir, `${slug}-${width}.webp`);
    const info = await sharp(input).resize({ width, height: Math.round(width * 5 / 8), fit: "cover", position: "attention" }).webp({ quality: 78, effort: 5 }).toFile(output);
    variants.push({ width: info.width, height: info.height, bytes: info.size, path: output });
  }
  report.push({ slug, source: input, originalWidth: inputMeta.width, originalHeight: inputMeta.height, variants });
}
console.log(`Generated responsive WebP variants for ${report.length} selected articles.`);
for (const article of report) console.log(`${article.slug}: ${article.variants.map(({ width, bytes }) => `${width}px=${Math.round(bytes / 1024)}KB`).join(", ")}`);
