import assert from "node:assert/strict";
import { articleParagraphs, buildBlogSeo, serializeSchema } from "../src/utils/blogSeo.js";
import { localBlogSearchCopy } from "../src/data/localBlogSearchCopy.js";
import { relatedBlogsForArticle } from "../src/utils/blogRelations.js";
import { blogBlocks, inlineParts, plainBlogText } from "../src/utils/blogContent.js";

const blog = { slug: "ac-care", title: "AC care in Jaipur", excerpt: "Simple maintenance checks.", content: "Keep this original short article.", createdAt: "2026-01-02T10:00:00Z", metaTitle: "AC Maintenance Guide", metaDescription: "Know when your AC needs maintenance.", focusKeyword: "AC care", secondaryKeywords: "AC care, maintenance" };
const seo = buildBlogSeo(blog, "/assets/ac.webp");
assert.equal(seo.title, blog.metaTitle);
assert.equal(seo.description, blog.metaDescription);
assert.equal(seo.canonical, "https://localpintu.com/blogs/ac-care/");
assert.equal(seo.imageUrl, "https://localpintu.com/assets/ac.webp");
assert.equal(seo.schemas[0].headline, blog.title);
assert.equal(seo.schemas[0].datePublished, "2026-01-02T10:00:00.000Z");
assert.deepEqual(seo.keywords, ["AC care", "maintenance", "AC care Jaipur", "professional AC care", "AC care booking checklist"]);
assert.deepEqual(articleParagraphs(blog), [blog.content]);
assert.equal(seo.schemas[0].wordCount, 5);
const invalid = buildBlogSeo({ ...blog, createdAt: "bad", updatedAt: "bad", metaTitle: " ", metaDescription: " " }, "data:image/png;base64,abc");
assert.equal(invalid.title, `${blog.title} | LocalPintu`);
assert.equal(invalid.description, blog.excerpt);
assert.equal(invalid.schemas[0].datePublished, undefined);
assert.equal(invalid.schemas[0].image, undefined);
assert.ok(!serializeSchema({ title: "</script><script>" }).includes("<"));
assert.equal(JSON.parse(serializeSchema({ title: "</script>" })).title, "</script>");
console.log("PASS: blog metadata, canonical URLs, schema, short content and safe serialization");

const localCopy = Object.entries(localBlogSearchCopy);
assert.equal(localCopy.length, 25);
assert.equal(new Set(localCopy.map(([, [title]]) => title)).size, localCopy.length);
assert.equal(new Set(localCopy.map(([, [, description]]) => description)).size, localCopy.length);
for (const [slug, [title, description]] of localCopy) {
  const result = buildBlogSeo({ ...blog, slug });
  assert.equal(result.title, title);
  assert.equal(result.description, description);
  assert.equal(result.canonical, `https://localpintu.com/blogs/${slug}/`);
  assert.ok(title.length <= 65 && description.length <= 170);
}
const localDrain = { slug: "washing-machine-repair-in-mansarovar-jaipur-stuck-on-drain" };
const cityDrain = { slug: "washing-machine-repair-jaipur-water-left-in-drum" };
assert.equal(relatedBlogsForArticle(localDrain, [cityDrain])[0], cityDrain);
assert.equal(relatedBlogsForArticle(cityDrain, [localDrain])[0], localDrain);
assert.deepEqual(relatedBlogsForArticle(cityDrain, [{ ...localDrain, isActive: false }]), []);
for (const [legacy, current] of [
  ["ac-not-cooling-safe-checks-jaipur", "ac-repair-near-me-jaipur"],
  ["ro-water-purifier-leaking-service-jaipur", "ro-uninstallation-near-me"],
  ["ro-water-purifier-low-flow-guide-jaipur", "ro-service-near-me-jaipur"],
  ["washing-machine-not-draining-jaipur", "washing-machine-repair-vaishali-nagar"],
]) {
  assert.deepEqual(inlineParts(`[Guide](https://localpintu.com/blogs/${legacy}/)`), [{ text: "Guide", href: `/blogs/${current}` }]);
}

const { snapshotHtml, renderBody } = await import('./prerender-blogs.mjs');
assert.equal(blogBlocks('## Drain checks\nRead the manual.')[0].type, 'heading');
assert.equal(plainBlogText('## Drain checks\nRead [service plans](/applications/appliance-repair).'), 'Drain checks Read service plans.');
assert.equal(inlineParts('[unsafe](javascript:alert)')[0].href, undefined);
assert.equal(inlineParts('[unsafe](//unknown.example)')[0].href, undefined);
const body = renderBody('## Safe checks\n<script>alert(1)</script>\n[Washing services](/applications/appliance-repair?category=washing-machine)');
assert.ok(body.includes('<h2 id="section-0">Safe checks</h2>'));
assert.ok(body.includes('&lt;script&gt;'));
assert.ok(!body.includes('<script>'));
const template = '<html><head><title>Home</title><link rel="canonical" href="https://localpintu.com/" data-rh="true"></head><body><div id="root"></div></body></html>';
const html = snapshotHtml(template, seo, body, { slug: blog.slug, blog: { ...blog, content: '</script><script>alert(1)</script>' } });
assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
assert.ok(html.includes('data-blog-snapshot="true"'));
assert.ok(html.includes('<h2 id="section-0">Safe checks</h2>'));
assert.ok(!html.includes('</script><script>alert(1)</script>'));
assert.ok(html.includes('id="blog-snapshot-data"'));
console.log('PASS: crawlable snapshots, safe structured headings/links, canonical replacement and escaped inline data');

const { relatedPlansForBlog, serviceForArticle } = await import('../src/utils/blogRelations.js');
const catalog = {
  services: [{ _id: 's', slug: 'appliance-repair', title: 'Appliance Repair' }],
  categories: [{ _id: 'c', serviceId: { _id: 's' }, title: 'Washing machine', slug: 'washing-machine' }],
  childServices: [{ _id: 'ch', categoryId: 'c', title: 'Front load' }],
  plans: [{ _id: 'p', childServiceId: 'ch', title: 'Check-up' }],
};
assert.equal(relatedPlansForBlog({ slug: 'washing-machine-not-draining' }, catalog).length, 1);
assert.equal(relatedPlansForBlog({ slug: 'amc-service' }, catalog).length, 1);
assert.equal(relatedPlansForBlog({ slug: 'water-purifier-repair' }, catalog).length, 0);
assert.equal(serviceForArticle({ slug: 'ac-service-vs-repair-jaipur' }).to, '/applications/appliance-repair?category=ac-repair-services');
assert.equal(relatedPlansForBlog({ slug: 'washing-machine-not-draining' }, { ...catalog, categories: [{ ...catalog.categories[0], isActive: false }] }).length, 0);
assert.equal(relatedPlansForBlog({ slug: 'washing-machine-not-draining' }, { ...catalog, childServices: [] }).length, 0);
console.log('PASS: relevant plans, AMC guides, populated relations and inactive/missing hierarchy exclusion');

const { addJaipurApplianceGuides, getJaipurApplianceGuide } = await import('../src/data/jaipurApplianceGuides.js');
const { articleFaqsForBlog, blogCoverAlt } = await import('../src/utils/blogSeo.js');
const archived = { slug: 'older-washer-article', title: 'Older washer article' };
const journal = addJaipurApplianceGuides([archived]);
const newGuides = journal.slice(0, -1);
assert.equal(journal.at(-1), archived);
assert.equal(newGuides.length, 20);
for (const key of ['slug', 'title', 'content', 'metaTitle', 'metaDescription', 'focusKeyword']) {
  assert.equal(new Set(newGuides.map(guide => guide[key])).size, 20, `Repeated guide ${key}`);
}
for (const guide of newGuides) {
  assert.equal(getJaipurApplianceGuide(guide.slug), guide);
  assert.match(guide.title, / in Jaipur: .+/);
  assert.ok(guide.metaTitle.length <= 65);
  const guideSeo = buildBlogSeo(guide);
  assert.equal(guideSeo.canonical, `https://localpintu.com/blogs/${guide.slug}/`);
  assert.equal(guideSeo.title, guide.title);
  assert.equal(guideSeo.description, guide.metaDescription);
  assert.equal(guideSeo.schemas[0].headline, guide.title);
  assert.ok(guideSeo.keywords.includes(guide.focusKeyword));
  assert.ok(guideSeo.keywords.every(keyword => !/Jaipur Jaipur/i.test(keyword)));
  assert.ok(blogCoverAlt(guide).startsWith('Technician in a navy uniform'));
  assert.equal(articleFaqsForBlog(guide).length, 2);
  assert.ok(guide.content.includes(`(${serviceForArticle(guide).to})`), `Mismatched booking route for ${guide.slug}`);
}
const previousMicrowave = { slug: "microwave-oven-repair-jaipur-turntable-stopped", title: "Microwave Turntable Not Spinning in Jaipur", _id: "existing" };
const refreshedMicrowave = addJaipurApplianceGuides([previousMicrowave]).filter(guide => guide.slug === previousMicrowave.slug);
assert.equal(refreshedMicrowave.length, 1);
assert.equal(refreshedMicrowave[0]._id, previousMicrowave._id);
assert.equal(refreshedMicrowave[0].title, "Microwave Service and Repair in Jaipur: Turntable Not Spinning");
assert.deepEqual(relatedBlogsForArticle({ slug: "tax-filing", title: "Tax filing" }, journal), []);
console.log('PASS: 20 unique appliance guides, authored FAQs, cover descriptions and booking destinations');
