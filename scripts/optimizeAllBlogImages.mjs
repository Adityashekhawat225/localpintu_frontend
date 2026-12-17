import { movingGuides } from "../src/data/jaipurMovingGuides.js";
import { readFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { addJaipurDriverGuides } from "../src/data/jaipurDriverGuides.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const images = JSON.parse(await readFile(join(root, "src/data/blogImages.json"), "utf8"));
const targets = JSON.parse(await readFile(join(root, "src/data/blogSeoTargetsNov2026.json"), "utf8"));
const premiumDir = join(root, "src/assets/blog-premium");
const outputDir = join(root, "public/blog-images");
await mkdir(outputDir, { recursive: true });
const responsive = {};
for (const [slug, target] of Object.entries(targets)) responsive[slug] = true;
responsive["ro-installation"] = true;

// Five current guides do not yet have an article-specific image file. Use a
// same-category local editorial image so their hero never depends on an API
// redirect or displays a broken-image placeholder.
const fallbackImageBySlug = {
  "ac-not-cooling-safe-checks-jaipur": "best-ac-repair-and-service-in-jaipur.webp",
  "geyser-not-heating-water-safe-checks-jaipur": "geyser-not-heating-repair.webp",
  "microwave-not-heating-safe-checks-jaipur": "microwave-oven-repair-service-in-jaipur.webp",
  "refrigerator-not-cooling-guide-jaipur": "fridge-cooling-repair-service.webp",
  "washing-machine-maintenance-guide-jaipur": "best-washing-machine-repair-service-in-jaipur.webp",
};
const imageSources = new Map();
const applianceCovers = JSON.parse(await readFile(join(root, "src/data/jaipurApplianceCovers.json"), "utf8"));
for (const [slug, imagePath] of Object.entries(images)) {
  if (imagePath.startsWith("/media/blogs/")) imageSources.set(slug, join(root, "public", imagePath.slice(1)));
}
for (const filename of await readdir(premiumDir)) {
  const slug = filename.replace(/\.webp$/i, "");
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && /\.webp$/i.test(filename)) {
    imageSources.set(slug, join(premiumDir, filename));
  }
}
for (const [slug, filename] of Object.entries(fallbackImageBySlug)) {
  if (!imageSources.has(slug)) imageSources.set(slug, join(premiumDir, filename));
}
for (const slug of Object.keys(applianceCovers)) {
  imageSources.set(slug, join(root, "public/media/blogs", `jaipur-guide-${slug}.webp`));
}
const decemberSlugs = new Set(movingGuides.map(g => g.slug));
const requiredGuides = new Set([...movingGuides, ...addJaipurDriverGuides([])].map(({ slug, image }) => {
  imageSources.set(slug, join(root, "public", image.slice(1)));
  return slug;
}));

let generated = 0;
for (const [slug, source] of imageSources) {
  try {
    await sharp(source).metadata();
  } catch (error) {
    if (Object.hasOwn(applianceCovers, slug) || requiredGuides.has(slug)) throw new Error(`Invalid Jaipur guide cover for ${slug}`, { cause: error });
    continue;
  }
  responsive[slug] = true;
  for (const width of [480, 800, 1200]) {
    const output = join(outputDir, `${slug}-${width}.webp`);
    try { await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: decemberSlugs.has(slug) ? 73 : 78, effort: 5 }).toFile(output); generated++; }
    catch (error) { throw new Error(`Unable to optimize ${slug}: ${error.message}`); }
  }
}
await writeFile(join(root, "src/data/blogResponsiveImages.json"), JSON.stringify(responsive, null, 2) + "\n");
console.log(`Responsive image map prepared; generated ${generated} local WebP variants from article and category artwork.`);
