import assert from "node:assert/strict";
import { readFile, writeFile, access } from "node:fs/promises";
import { movingGuides } from "../src/data/jaipurMovingGuides.js";
import { rateSummary } from "../src/data/setupPlans.js";
import { BUSINESS_DEFAULTS } from "../src/utils/businessSeo.js";
const base = new URL("../dist/",import.meta.url);
const read = path => readFile(new URL(path,base),"utf8");
const site = "https://localpintu.com";
const api = "https://api.localpintu.com/api/";
async function get(path) {
  const r = await fetch(api+path,{signal:AbortSignal.timeout(20000)});
  assert.equal(r.status,200);
  return r.json();
}
const {data:settings} = await get("pricing-settings?view=site");
const {servicePlans} = await get("service-plans?view=storefront");
for(const key of ["businessName","phoneDisplay","addressLine1","addressLine2","email"]) assert.equal(settings[key], BUSINESS_DEFAULTS[key],key);
const main=await read("sitemap.xml"), blog=await read("blog-sitemap.xml"), robots=await read("robots.txt");
const rows=[];
for(const guide of movingGuides){
  const path="/blogs/"+guide.slug+"/",url=site+path;
  const html=await read(path.slice(1)+"index.html");
  for(const map of [main,blog]) assert.equal(map.split("<loc>"+url+"</loc>").length,2,url);
  for(const [,rule] of robots.matchAll(/^Disallow:\s*(\S+)/gm)) assert.ok(!path.startsWith(rule),rule);
  assert.equal(html.match(/rel="canonical" href="([^"]+)"/)?.[1],url);
  assert.ok(html.includes(guide.metaDescription),url);
  assert.ok(html.includes(guide.title),url);
  const links=[...new Set([...html.matchAll(/<a\b[^>]*href="(\/[^"]*)"/g)].map(m=>m[1]))];
  for(const link of links){
    const target=new URL(link,site);
    assert.equal(target.origin,site);
    await access(new URL(target.pathname.slice(1).replace(/\/?$/, "/").replace(/^\//,"")+"index.html",base));
  }
  const {rates}=rateSummary(guide.slug,servicePlans);
  assert.ok(rates.length && rates.every(rate=>html.includes(rate)),guide.slug+" catalogue");
  rows.push({url,title:guide.title,description:guide.metaDescription,canonicalMatches:true,bothSitemaps:true,robotsAllowed:true,links,rates});
}
const probe=await fetch(site+"/blogs/localpintu-missing-dec17-check/",{redirect:"manual",signal:AbortSignal.timeout(15000)});
await probe.body.cancel();
const evidence={checked:new Date(),businessSource:api+"pricing-settings?view=site",business:BUSINESS_DEFAULTS,planSource:api+"service-plans?view=storefront",liveMissingPage:{url:probe.url,status:probe.status},rows};
await writeFile(new URL("../reports/jaipur-december-guides/build-evidence.json",import.meta.url),JSON.stringify(evidence,null,2));
console.log("Validated",rows.length,"articles. Live missing page status",probe.status);

