import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const posts = JSON.parse(await fs.readFile(new URL(process.argv[2] || '../../Backend/data/seoBlogsNewServiceOct262026.json', import.meta.url)));
const sitemap = await fs.readFile(new URL('../dist/blog-sitemap.xml', import.meta.url), 'utf8');
for (const post of posts) {
  const html = await fs.readFile(new URL(`../dist/blogs/${post.slug}/index.html`, import.meta.url), 'utf8');
  assert.ok(html.includes(post.metaTitle));
  assert.ok(html.includes(`https://localpintu.com/blogs/${post.slug}`));
  assert.ok(html.includes('BlogPosting'));
  assert.ok(sitemap.includes(`/blogs/${post.slug}`));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  const snapshot = JSON.parse(html.match(/id="blog-snapshot-data">([\s\S]*?)<\/script>/)[1]);
  assert.equal(snapshot.blog.content, post.content);
  const image = await fs.readFile(new URL(`../dist/media/blogs/${post.imageFile}`, import.meta.url));
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  console.log(`PASS ${post.slug}: content, image, canonical, H1, schema and sitemap`);
}
