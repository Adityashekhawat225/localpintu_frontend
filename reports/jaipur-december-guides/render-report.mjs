import fs from 'node:fs'
import chrome from 'puppeteer-core'
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const rows=f=>JSON.parse(read(f+'.json')).rows
const csv=f=>read(f+'.csv').trim().split(/\r?\n/).slice(1).map(l=>l.slice(1,-1).split('","').map(v=>v.replaceAll('""','"')))
const audit=csv('audit-110'), kw=csv('keyword-map'), lab=rows('mobile-lab'),live=rows('live-status'), data=rows('build-evidence')
const names=['Washing machine','Fridge','RO purifier','Microwave','Geyser','Kitchen chimney','Split AC','Wedding driver','Airport driver']
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
let pages=[]
function page(label,title,body){pages.push(`<section><header>LOCALPINTU &nbsp; / &nbsp; JAIPUR <span>17 DEC 2026</span></header><small>${label}</small><h1>${title}</h1>${body}<footer>SEO WORK REPORT &nbsp; / &nbsp; 9 BLOGS <span>${String(pages.length+1).padStart(2,'0')}</span></footer></section>`)}
function table(head,rs){return '<table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rs.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
if(audit.length!==110||data.length!==9||live.some(x=>x.status!==200||x.canonical!=='https://localpintu.com'))throw Error('Review evidence')
page('01   /   SUMMARY','9 blogs ka SEO work report',`<p>Jaipur ke liye 6 appliance repair guides, 1 AC shifting guide aur 2 driver service guides ka local production build verify ho gaya hai.</p>
<div class="call"><b>Live status &nbsp; · &nbsp; 0/9 published pages verified</b><br>Sabhi 9 URLs par HTTP 200 mila, lekin blog ki heading missing thi aur canonical homepage ka tha. Deployment aur Google indexing is kaam mein shamil nahi the.</div>
<div class="stats">${['PASS','PARTIAL','PENDING','BLOCKED','NOT APPLICABLE'].map(s=>'<div><strong>'+audit.filter(r=>r[2]===s).length+'</strong>'+s+'</div>').join('')}</div>
<h2>110 checks ka matlab</h2><p>Ye counts poore 9-blog group ke hain. PASS ka matlab hai ki diye gaye kaam ka evidence mila. In numbers se Google ranking ya traffic growth ka andaaza nahi lagaya ja sakta.</p>
<h2>Kya deliver hua</h2>${table(['Area','Verified work'],[
['Keyword research','9 primary targets, har blog ke 6 related terms aur 5 search results ka review.'],
['Content','9 unique titles aur descriptions, Jaipur examples, 27 visible FAQs aur catalogue prices.'],
['Images','9 original AI covers, 27 WebP files. Mobile cover ka maximum size 29,592 bytes tha.'],
['Technical SEO','Canonical, crawl rules, sitemaps, schema, service links aur mobile layout check kiye.'],
['Reporting','Keyword map, competitor review, social drafts aur Search Console monitoring ka test.']])}
<p class="note">Pages 2–4 par har blog ki details hain. Page 5 par mobile results aur page 6 se sabhi 110 checks hain.</p>`)
for(let i=0;i<9;i+=3)page('02   /   ARTICLE DETAILS', ['Washing machine, fridge aur RO','Microwave, geyser aur chimney','AC aur driver services'][i/3],data.slice(i,i+3).map((d,j)=>{
 const k=kw.find(x=>x[3]===d.url),slug=d.url.split('/').at(-2)
 const img=fs.readFileSync('../../public/blog-images/'+slug+'-480.webp').toString('base64')
 return `<article><div class="top"><img src="data:image/webp;base64,${img}"><div><h3>${esc(d.title)}</h3><b>Primary keyword</b> &nbsp;${esc(k[1])}<br><a href="${d.url}">/${slug}/</a></div></div><p><b>Meta description</b> &nbsp;${esc(d.description)}</p><p><b>Related terms</b> &nbsp;${esc(k[2])}</p><div class="meta">${k[11]} words &nbsp; · &nbsp; ${k[15]} linking pages &nbsp; · &nbsp; ${(k[9]/1024).toFixed(1)} KB mobile cover &nbsp; · &nbsp; ${d.rates.length} catalogue rates</div></article>`
}).join('')+'<p class="note">Links planned public URLs hain. Linking pages local build ke alag pages hain jo article ko link karte hain.</p>')
page('03   /   TECHNICAL REVIEW','Mobile tests aur live checks',table(['Guide','Speed /100','Access /100','LCP (s)','CLS','TBT (ms)'],data.map((d,i)=>{let m=lab.find(x=>d.url.includes('/'+x.slug+'/'));return [names[i],m.performance,m.accessibility,(m.lcpMs/1000).toFixed(2),m.cls,m.tbtMs]}))+`
<p class="note">Lighthouse 13.4.1 · Local mobile simulation. External HTTPS blocked tha. LCP main content ka load time, CLS layout shift aur TBT browser ka blocking time hai. Speed aur Access columns performance aur accessibility scores hain.</p>
<h2>Sabse pehle kya check karein</h2><p><b>1. Hosting.</b> Ek missing blog URL par bhi 200 mila. Hosting par unknown paths ke liye HTTP 404 verify karein. Deployment ke baad har article ka H1, canonical aur sitemap entry dobara check karein.</p>
<p><b>2. Mobile performance.</b> Washing machine aur wedding driver ke scores sabse kam the. Production analytics ke saath 3 repeat runs mein browser ke long tasks inspect karein. Real Core Web Vitals abhi available nahi hain.</p>
<p><b>3. Search performance.</b> Publishing ke baad 28 din ke clicks, impressions, CTR, average position aur booking clicks compare karein. Dono driver pages ke shared queries alag dekhein.</p>
<div class="call">Public business settings se naam, address aur phone match kiye. Google Business Profile, backlinks, customer reviews aur expert credentials independently verify nahi hue. Koi external post ya outreach nahi bheji gayi.</div>`)
for(let i=0;i<110;i+=15)page('04   /   AUDIT EVIDENCE','Checks '+(i+1)+'–'+Math.min(110,i+15),'<div class="audit">'+table(['#','SEO check','Status','Evidence or limitation'],audit.slice(i,i+15).map(([n,c,s,e])=>[n,esc(c),'<b class="'+s.split(' ')[0]+'">'+s+'</b>',esc(e)]))+'</div><p class="note">K keyword map · C competitor review · G guide source · T build tests · B build evidence · L live checks · M mobile lab · R references · F Search Console fixture · P preview · S social drafts · O outreach plan</p>'+(i===105?'<h2>Evidence files</h2><p>Frontend/reports/jaipur-december-guides/</p><p>audit-110.csv · keyword-map.csv · competitors.md · build-evidence.json · live-status.json · mobile-lab.json · reference-check.json · outreach.md · social-drafts.csv · preview.html</p><p>Source — Frontend/src/data/jaipurMovingGuides.js<br>Tests — Frontend/scripts/check-moving-guides.mjs, verify-dec17.mjs, test-setup-monitor.mjs</p>':''))
const html=`<!doctype html><meta charset="utf-8"><title>LocalPintu SEO | 17 Dec 2026</title><style>
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#182c42;font:14px/1.43 Arial}section{width:210mm;height:296mm;position:relative;padding:13mm 14mm;break-after:page}section:last-child{break-after:auto}header,footer,small{font-size:11px;letter-spacing:1.6px;font-weight:bold;color:#006c67}header{border-bottom:2px solid;padding-bottom:12px;margin-bottom:24px}span{float:right}footer{position:absolute;bottom:10mm;left:14mm;right:14mm;border-top:1px solid #ccd7dd;padding-top:10px}h1{font-size:30px;margin:6px 0 17px;letter-spacing:-.7px}h2{font-size:18px;margin:18px 0 4px}h3{font-size:16px;line-height:1.25;margin:0 0 5px}p{margin:8px 0 12px}.call{background:#e8f5f1;border-left:4px solid #007971;padding:15px;margin:18px 0}.stats,.top{display:flex;gap:14px;align-items:center}.stats div{flex:1;font-size:10px;font-weight:bold}strong{display:block;font-size:30px}table{width:100%;border-collapse:collapse;font-size:13px}td,th{padding:9px;text-align:left;vertical-align:top}td{border-bottom:1px solid #dde5e9}th{background:#15364b;color:white}tr:nth-child(even){background:#f3f7f9}.note,a{font-size:12px;color:#486274}.note{margin-top:15px}img{width:150px;border-radius:6px}article{padding:13px 0;border-top:1px solid #b9cacc;font-size:13px}article p{margin:7px 0}.meta,.PASS{color:#006962;font-weight:bold}.audit table{font-size:12px}.audit td{padding:8px 6px}.audit td:nth-child(2){width:25%}.audit td:nth-child(3){width:17%}.BLOCKED{color:#953b22}.PARTIAL,.PENDING{color:#875400}
</style>${pages.join('')}`
fs.writeFileSync('seo-report.html',html)
const browser=await chrome.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
 const p=await browser.newPage();await p.setContent(html)
 const gaps=await p.evaluate(()=>[...document.querySelectorAll('footer')].map(f=>Math.floor(f.getBoundingClientRect().top-f.previousElementSibling.getBoundingClientRect().bottom)))
 console.log(gaps)
 if(Math.min(...gaps)<0)throw Error('overflow')
 await p.pdf({path:'LocalPintu-SEO-17-Dec-2026.pdf',preferCSSPageSize:true,printBackground:true})
}finally{await browser.close()}
