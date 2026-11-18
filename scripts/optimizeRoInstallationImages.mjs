import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";

const source = fileURLToPath(new URL("../src/assets/blog-premium/branded/ro-installation.webp", import.meta.url));
const directory = path.dirname(source);
const metadata = await sharp(source).metadata();
if (!metadata.width || !metadata.height) throw new Error("RO installation hero has no readable dimensions.");

for (const width of [480, 800, 1200]) {
  const output = path.join(directory, `ro-installation-${width}.webp`);
  const result = await sharp(source)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(output);
  if (result.size > 200_000) throw new Error(`${path.basename(output)} is ${result.size} bytes; expected at most 200 KB.`);
  console.log(`${path.basename(output)} ${result.width}x${result.height} ${result.size} bytes`);
}
