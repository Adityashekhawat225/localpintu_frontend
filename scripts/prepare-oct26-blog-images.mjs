import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const root = path.resolve(import.meta.dirname, '../..');
const posts = JSON.parse(await fs.readFile(path.join(root, 'Backend/data/seoBlogsNewServiceOct262026.json')));
const sources = JSON.parse(await fs.readFile(path.join(root, 'artifacts/oct26-blog-image-sources.json')));
const mapPath = path.join(root, 'Frontend/src/data/blogImages.json');
const imageMap = JSON.parse(await fs.readFile(mapPath));
for (let i = 0; i < posts.length; i++) {
  const post = posts[i];
  const image = await sharp(sources[i]).resize(1200, 675, { fit: 'cover' }).webp({ quality: 82 }).toBuffer();
  for (const directory of ['Frontend/public/media/blogs', 'Backend/public/catalog/blogs']) {
    await fs.writeFile(path.join(root, directory, post.imageFile), image);
  }
  imageMap[post.slug] = `/media/blogs/${post.imageFile}`;
  console.log(`${post.slug}: ${image.length} bytes`);
}
await fs.writeFile(mapPath, JSON.stringify(imageMap, null, 2) + '\n');
