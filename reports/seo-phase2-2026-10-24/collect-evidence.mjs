// Read-only public HTTP audit. Writes only this report directory, never the app/CMS.
import { readFile, writeFile } from 'node:fs/promises';
import { serviceForArticle } from '../../src/utils/blogRelations.js';
const dir = new URL('./', import.meta.url), site = 'https://localpintu.com';
const get = async path => {
  const response = await fetch(path.startsWith('http') ? path : `https://api.localpintu.com/api${path}`, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error(`${path}: ${response.status}`);
  return response;
};
const csv = async (name, headers, rows) => writeFile(new URL(name, dir), '\uFEFF' + [headers, ...rows].map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\n'));
const id = value => String(value?._id || value || '');
const [s, c, ch, p, b] = await Promise.all(['/appliance-services', '/service-categories', '/child-services', '/service-plans?view=storefront', '/blogs'].map(async path => (await get(path)).json()));
const active = entries => entries.filter(item => item.isActive !== false);
const services = active(s.services), categories = active(c.serviceCategories), children = active(ch.childServices), plans = active(p.servicePlans);
const capability = categories.map(category => {
  const service = services.find(item => id(item._id) === id(category.serviceId));
  const eligibleChildren = children.filter(item => id(item.categoryId) === id(category._id));
  const eligiblePlans = plans.filter(item => eligibleChildren.some(child => id(child._id) === id(item.childServiceId)));
  return service && { category: category.title.trim(), slug: category.slug, hub: `/applications/${service.slug}`, children: eligibleChildren.map(item => item.title), plans: eligiblePlans.map(item => ({ title: item.title, description: item.description || '' })) };
}).filter(Boolean);
let cursor = 0;
const entries = active(b.blogs), blogs = [], pages = [];
await Promise.all(Array.from({ length: 3 }, async () => {
  while (cursor < entries.length) {
    const entry = entries[cursor++];
    const { blog } = await (await get(`/blogs/slug/${encodeURIComponent(entry.slug)}`)).json();
    const url = `${site}/blogs/${blog.slug}`;
    const response = await get(url), html = await response.text();
    const links = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].flatMap(match => {
      try { const target = new URL(match[1].replaceAll('&amp;', '&'), url); return target.hostname === 'localpintu.com' ? [{ target: target.href, anchor: match[2].replace(/<[^>]*>/g, '').trim() }] : []; } catch { return []; }
    });
    const images = [...html.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => ({ src: tag.match(/\bsrc="([^"]*)"/)?.[1] || '', alt: tag.match(/\balt="([^"]*)"/)?.[1] ?? null, width: tag.match(/\bwidth="([^"]*)"/)?.[1] || '', height: tag.match(/\bheight="([^"]*)"/)?.[1] || '' }));
    blogs.push({ slug: blog.slug, title: blog.title, content: blog.content || '', excerpt: blog.excerpt || '', updatedAt: blog.updatedAt, url });
    pages.push({ url, finalUrl: response.url, links, images });
  }
}));
blogs.sort((a,b) => a.slug.localeCompare(b.slug));
const pathKey = url => new URL(url).pathname.replace(/\/$/, '');
const incoming = url => pages.filter(page => page.url !== url && page.links.some(link => pathKey(link.target) === pathKey(url))).map(page => page.url);
await writeFile(new URL('evidence.json', dir), JSON.stringify({ checkedAt: new Date().toISOString(), scope: 'Public catalogue and all active blog bodies/raw HTML; not authenticated indexing, Google ranking or full rendered link graph', capability, blogs, pages }, null, 2));
await csv('service-capability.csv', ['category','existing_hub','existing_selector','active_child_names','active_plan_names','status','limits'], capability.map(item => [item.category, site+item.hub, site+item.hub+'?category='+item.slug, item.children.join('; '), item.plans.map(plan => plan.title).join('; '), item.plans.length ? 'CONFIRMED' : 'DATA REQUIRED', 'Catalogue only; pincode coverage, available staff and current pricing not independently verified']));
const reviewRows = blogs.map(blog => {
  const missing = !blog.content.trim(), related = serviceForArticle(blog), inlinks = incoming(blog.url);
  const locality = /mansarovar|vaishali|khatipura|malviya|murlipura|jhotwara|raja-park|patrakar/.test(blog.slug);
  const claims = /best-|top-|emergency|199|service-cent/.test(blog.slug);
  return [blog.url, missing ? 'EXPAND' : locality || claims ? 'UPDATE' : 'KEEP', missing ? 'CONFIRMED' : 'HIGH CONFIDENCE', missing ? 'Article body absent; excerpt exists' : locality ? 'Locality topic; distinct local utility requires review' : claims ? 'Price/superlative/affiliation claim review needed' : 'Body exists; retain unless GSC/subject-matter review identifies a gap', missing ? 'Write original body: symptom/work scope, plan exclusions, booking preparation, FAQs and relevant selector' : 'Review factual scope and support terms; avoid arbitrary rewriting', site+related.to, inlinks.length, 'DATA REQUIRED', 'DATA REQUIRED', 'DATA REQUIRED', 'DATA REQUIRED', 'No merge/redirect/noindex without query and equity evidence'];
});
await csv('all-blog-actions.csv', ['url','decision','classification','evidence','exact_action','booking_destination','incoming_blog_pages_in_sample','indexed','impressions_clicks','ranking_queries','backlinks','equity_guard'], reviewRows);
const empty = blogs.filter(blog => !blog.content.trim());
await csv('empty-blog-recovery.csv', ['url','classification','decision','topical_value','commercial_destination','indexing_clicks_rankings_backlinks','implementation','priority','validation'], empty.map(blog => [blog.url,'HIGH CONFIDENCE','B - Rewrite (provisional; A requires documented historical value)',blog.title,site+serviceForArticle(blog).to,'DATA REQUIRED','Prepare editorial body at same slug; no publishing in this phase','P1','Expert review; body visible; links correct; compare GSC and qualified bookings']));
await csv('internal-links-observed.csv', ['source','target','anchor','classification','scope'], pages.flatMap(page => page.links.map(link => [page.url,link.target,link.anchor,'CONFIRMED','Raw article HTML; may include breadcrumb/related/CTA links; not a rendered whole-site graph'])));
await csv('incoming-links.csv', ['url','incoming_blog_count','incoming_blog_urls','classification','orphan_status'], blogs.map(blog => [blog.url,incoming(blog.url).length,incoming(blog.url).join('; '),'CONFIRMED','Not established: homepage/listing/rendered graph and GSC required']));
const proposed = blogs.map(blog => {
  const target = serviceForArticle(blog), page = pages.find(page => page.url === blog.url);
  const exists = page.links.some(link => link.target === site+target.to);
  return [blog.url,site+target.to,target.label,exists?'VERIFY existing; do not duplicate':'PROPOSE contextual link','HIGH CONFIDENCE','After service-scope or booking-preparation paragraph','P1','Preserve URL/selector; editor review; raw and rendered anchor check; assisted booking events'];
});
await csv('internal-link-actions.csv',['source','target','anchor','action','classification','placement','priority','validation'],proposed);
await csv('image-audit.csv',['url','src','alt','width','height','classification','action'],pages.flatMap(page=>page.images.map(img=>[page.url,img.src,img.alt,img.width,img.height,'CONFIRMED',img.alt===null?'Review missing alt':!img.width||!img.height?'Verify intrinsic dimensions/aspect-ratio in rendered page':'Verify relevance and authenticity; do not rename existing assets'])));
const keywordRows=[];
for(const item of capability.filter(item=>item.plans.length)){
  const scope = item.slug === 'tv-desktop-laptop' ? 'LED TV check-up' : item.category;
  for(const intent of ['service','booking','technician','cost','plan inclusions','doorstep service','near me']) keywordRows.push([`${scope} ${intent} Jaipur`,'commercial',site+item.hub,site+item.hub+'?category='+item.slug,'HIGH CONFIDENCE','Research candidate, not observed rank/volume; no new URL']);
  for(const plan of item.plans) keywordRows.push([`${plan.title} Jaipur`,'commercial',site+item.hub,site+item.hub+'?category='+item.slug,'CONFIRMED','Plan name exists; demand/ranking unmeasured; avoid separate permutation pages']);
}
await csv('intent-expansion.csv',['keyword_candidate','intent','canonical_hub','booking_selector','classification','qualification'],keywordRows);
const candidates=[];
const tokens=blog=>new Set((blog.title+' '+blog.slug).toLowerCase().split(/[^a-z]+/).filter(x=>x.length>3&&!['jaipur','service','services','repair','best','near','localpintu'].includes(x)));
for(let i=0;i<blogs.length;i++)for(let j=i+1;j<blogs.length;j++){const a=tokens(blogs[i]),b=tokens(blogs[j]),intersection=[...a].filter(x=>b.has(x)).length,union=new Set([...a,...b]).size;const score=union?intersection/union:0;if(score>=.6)candidates.push([blogs[i].url,blogs[j].url,score.toFixed(2),'HYPOTHESIS','KEEP BOTH pending query-level review; title similarity is not cannibalization','Same-query ranking alternation, intent, clicks and backlinks required']);}
await csv('intent-overlap-review.csv',['page_a','page_b','title_token_similarity','classification','decision','required_evidence'],candidates);
const baseline=JSON.parse(await readFile(new URL('../seo-2026-10-23/live-evidence.json',dir),'utf8'));
const summary={activeBlogs:blogs.length,emptyBodies:empty.length,previousEmptyBodies:baseline.blogs.filter(blog=>!blog.content.trim()).length,activeCategoriesWithPlans:capability.filter(item=>item.plans.length).length,observedLinks:pages.reduce((n,p)=>n+p.links.length,0),alreadyLinkedSelectors:proposed.filter(row=>row[3].startsWith('VERIFY')).length,keywordCandidates:keywordRows.length,overlapPairs:candidates.length};
await writeFile(new URL('summary.json',dir),JSON.stringify(summary,null,2));
console.log(summary);
