import { mkdir, readFile, writeFile } from 'node:fs/promises';
const output=new URL('../reports/seo-phase3-2026-10-24/',import.meta.url);
await mkdir(output,{recursive:true});
const sitemap=await(await fetch('https://localpintu.com/sitemap.xml')).text();
const local=await readFile(new URL('../public/sitemap.xml',import.meta.url),'utf8');
const locs=xml=>[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
const submitted=locs(sitemap),planned=locs(local);
const variants=['https://localpintu.com/about/','https://localpintu.com/ABOUT','https://localpintu.com/applications/APPLIANCE-REPAIR','https://localpintu.com/applications/appliance-repair?category=washing-machine','https://localpintu.com/about?utm_source=audit','https://localpintu.com/phase3-missing-url','https://localpintu.com/blogs/phase3-missing-article','https://localpintu.com/cart','https://www.localpintu.com/about','http://localpintu.com/about','http://www.localpintu.com/about'];
const urls=[...new Set([...submitted,...planned,...variants])],pages=[];
let cursor=0;
const attr=(tag,key)=>tag.match(new RegExp(`\\b${key}=["']([^"']*)["']`,'i'))?.[1]||'';
await Promise.all(Array.from({length:4},async()=>{while(cursor<urls.length){const url=urls[cursor++];let current=url;const redirects=[];try{
  let response;
  for(let hop=0;hop<7;hop++){
    response=await fetch(current,{redirect:'manual',signal:AbortSignal.timeout(15000)});
    if(![301,302,303,307,308].includes(response.status))break;
    const next=new URL(response.headers.get('location'),current).href;redirects.push({from:current,to:next,status:response.status});await response.body?.cancel();
    if(!['localpintu.com','www.localpintu.com'].includes(new URL(next).hostname))throw Error('External redirect not followed');
    if(redirects.some(row=>row.from===next))throw Error('Redirect loop');current=next;if(hop===6)throw Error('Redirect limit');
  }
  const html=await response.text();const meta=[...html.matchAll(/<meta\b[^>]*>/gi)].map(x=>x[0]);
  const canonicals=[...html.matchAll(/<link\b[^>]*>/gi)].map(x=>x[0]).filter(tag=>attr(tag,'rel')==='canonical').map(tag=>attr(tag,'href'));
  const schemas=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>{try{return JSON.parse(x[1])}catch{return {invalid:true}}});
  const links=[...html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].flatMap(x=>{try{const link=new URL(x[1].replaceAll('&amp;','&'),current);return link.hostname==='localpintu.com'?[link.href]:[]}catch{return[]}});
  pages.push({url,finalUrl:current,status:response.status,redirects,titles:[...html.matchAll(/<title\b[^>]*>(.*?)<\/title>/gs)].map(x=>x[1]),descriptions:meta.filter(tag=>attr(tag,'name')==='description').map(tag=>attr(tag,'content')),canonicals,robots:meta.filter(tag=>['robots','googlebot','bingbot'].includes(attr(tag,'name'))).map(tag=>({name:attr(tag,'name'),value:attr(tag,'content')})),xRobots:response.headers.get('x-robots-tag'),headings:[...html.matchAll(/<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(x=>({tag:x[1],text:x[2].replace(/<[^>]*>/g,'')})),emptyRoot:html.includes('<div id="root"></div>'),schemas,links:[...new Set(links)]});
}catch(error){pages.push({url,redirects,error:error.message});}}}));
const robots=await(await fetch('https://localpintu.com/robots.txt')).text();
const key=url=>new URL(url).pathname.replace(/\/$/,'');
const matrix=pages.map(page=>{const incoming=pages.filter(source=>source.url!==page.url&&source.links?.some(link=>key(link)===key(page.url))).length;const noindex=page.robots?.some(tag=>/noindex/i.test(tag.value))||/noindex/i.test(page.xRobots||'');const issue=page.error||[page.status!==200?'non-200':'',page.redirects.length?'HTTP redirect':'',page.canonicals?.length!==1?'canonical count':'',page.emptyRoot?'body requires JavaScript':'',page.canonicals?.[0]&&key(page.canonicals[0])!==key(page.url)?'canonical differs from path':'',noindex?'noindex':''].filter(Boolean).join('; ');return [page.url,page.status||'',noindex?'No (observed noindex)':'Unconfirmed: raw checks only',page.canonicals?.join('; ')||'',submitted.includes(page.url)?'live':planned.includes(page.url)?'local build only':'no',incoming,issue,'Verify raw/rendered/Google-selected canonical; preserve route'];});
const csv=[['URL','Status','Indexable','Canonical','Sitemap','Internal Links (sample source count)','Issue','Action'],...matrix].map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(',')).join('\n');
await writeFile(new URL('indexability-matrix.csv',output),'\uFEFF'+csv);
await writeFile(new URL('raw-audit.json',output),JSON.stringify({checkedAt:new Date().toISOString(),submittedCount:submitted.length,localSitemapCount:planned.length,robots,pages},null,2));
console.log(JSON.stringify({pages:pages.length,liveSitemap:submitted.length,localSitemap:planned.length,errors:pages.filter(x=>x.error).length,invalidSchema:pages.filter(x=>x.schemas?.some(s=>s.invalid)).length}));
