import { readFile, writeFile, mkdir } from "node:fs/promises";
import { movingGuides } from "../src/data/jaipurMovingGuides.js";
import { renderBody } from "./prerender-blogs.mjs";
import { escapeXml } from "./sitemap-core.mjs";
import { articleFaqsForBlog } from "../src/utils/blogSeo.js";

const dist = new URL("../dist/", import.meta.url);
const out = new URL("../reports/jaipur-december-guides/", import.meta.url);
await mkdir(out, { recursive: true });
const read = path => readFile(new URL(path, dist), "utf8");
const site = "https://localpintu.com";
const urls = [...(await read("blog-sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const articles = new Map();
const inbound = new Map();
function tokens(text) {
  return text.replace(/\]\([^)]+\)/g, "]").toLowerCase().match(/[a-z0-9]+/g) || [];
}
function phrases(words) {
  return new Set(words.slice(4).map((_, i) => words.slice(i, i + 5).join(" ")));
}
for (const url of urls) {
  const html = await read(new URL(url).pathname.slice(1) + "index.html");
  for (const [, path] of html.matchAll(/<a\b[^>]*href="(\/blogs\/[a-z0-9-]+\/)"/g)) {
    if (site + path === url) continue;
    if (!inbound.has(path)) inbound.set(path, new Set());
    inbound.get(path).add(url);
  }
  const data = html.match(/id="blog-snapshot-data"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  const blog = data && JSON.parse(data).blog;
  if (blog) articles.set(blog.slug, phrases(tokens(blog.content || blog.excerpt || "")));
}

const rows = [["Title","Target query","Related terms","URL after deployment","Search description","Image alt","FAQ 1","FAQ 2","FAQ 3","FAQ 4","480px WebP bytes","1200px WebP bytes","Words","Mean words per sentence (body prose)","Query matches per 100 words","Exact query occurrences incl title","Unique referring pages","Most similar internal article","Shared five-word phrases (Jaccard %)"]];
const cards = [], previews = [];
const outreach = [["Article", "Suggested audience", "Post draft", "URL to verify before sharing"]];
const covers = [];
for (const g of movingGuides) {
  const path = "/blogs/" + g.slug + "/";
  const words = tokens(g.title + " " + g.excerpt + " " + g.content);
  const query = tokens(g.focusKeyword).join(" ");
  const prose = g.content.split("\n").filter(line => line && !line.startsWith("#")).join(" ").replace(/\]\([^)]+\)/g,"]");
  const sentences = prose.split(/[.!?]+(?:\s|$)/).filter(line => line.trim());
  const average = (tokens(prose).length / Math.max(1, sentences.length)).toFixed(1);
  const occurrences = words.join(" ").split(query).length - 1;
  const audience = g.slug.endsWith("-wedding") ? "Jaipur wedding planners" :
    g.slug.endsWith("-airport") ? "Jaipur family travel groups" :
    /microwave|chimney/.test(g.slug) ? "Jaipur kitchen appliance owners" :
    /geyser|ac-installation/.test(g.slug) ? "Housing societies and renovation teams" : "Jaipur residents and tenants";
  outreach.push([g.title,audience,g.excerpt + " Read the Jaipur guide from LocalPintu.",site+path]);
  const own = articles.get(g.slug);
  const matches = [];
  for (const [slug, other] of articles) {
    if (slug === g.slug) continue;
    const count = [...own].filter(p => other.has(p)).length;
    matches.push([slug, count / (own.size + other.size - count)]);
  }
  const [nearest, score] = matches.sort((a,b) => b[1] - a[1])[0];
  const files = await Promise.all([480,800,1200].map(w => readFile(new URL("blog-images/" + g.slug + "-" + w + ".webp", dist))));
  const image = i => '<img alt="' + escapeXml(g.imageAlt) + '" src="data:image/webp;base64,' + files[i].toString("base64") + '">';
  const faq = articleFaqsForBlog(g);
  const links = inbound.get(path)?.size || 0;
  if (!links || score > 0.8) throw Error("Check links or duplicate text for " + path);
  rows.push([g.title,g.focusKeyword,g.secondaryKeywords,site+path,g.metaDescription,g.imageAlt,...Array.from({length:4},(_,i)=>faq[i]?.question || ""),files[0].length,files[2].length,words.length,average,(100*occurrences/words.length).toFixed(2),occurrences,links,nearest,(score*100).toFixed(2)]);
  cards.push('<a href="#' + g.slug + '">' + image(0) + escapeXml(g.title) + '</a>');
  const page = await read(path.slice(1) + "index.html");
  const pricing = page.match(/<section aria-label="Service estimate">[\s\S]*?<\/section>/)?.[0] || "";
  const body = renderBody(g.content).replace(/href="\/blogs\/([a-z-]+)\/"/g, (m, slug) => movingGuides.some(b=>b.slug===slug) ? 'href="#'+slug+'"' : m).replaceAll('href="/','href="https://localpintu.com/');
  previews.push('<article id="' + g.slug + '"><a href="#top">Back to contents</a><h1>' + escapeXml(g.title) + '</h1><p>' + escapeXml(g.excerpt) + '</p>' + image(1) + pricing + body + '</article>');
  covers.push(files[0].length);
}
const header = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LocalPintu | Jaipur service guides</title><style>body{font:17px/1.65 system-ui;background:#faf7f1;color:#242434;max-width:980px;padding:4vw;margin:auto}h1{font:bold clamp(32px,5vw,54px)/1.15 Georgia}h2{line-height:1.25}article{max-width:710px;margin:80px auto;padding-top:20px;border-top:3px solid #ba592c}nav{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))}nav a{line-height:1.35;font-weight:650;text-decoration:none}img{width:100%;border-radius:10px;margin:10px 0}a{color:#824024}</style><body id="top"><small>LOCALPINTU / EDITORIAL PREVIEW</small><h1>Jaipur service guides</h1><p>AI-generated illustrations and illustrative examples. Service links open the public website.</p>';
await writeFile(new URL("preview.html",out),header+"<nav>"+cards.join("")+"</nav>"+previews.join("")+"</body></html>");
for (const [file, records] of [["keyword-map.csv", rows], ["social-drafts.csv", outreach]]) await writeFile(new URL(file,out),records.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n"));
console.log("Guides:",cards.length,"comparison corpus:",articles.size,"largest mobile WebP:",Math.max(...covers),"bytes");
