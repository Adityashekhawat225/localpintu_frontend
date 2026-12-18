import { rateSummary, setupPlanSlugs } from "../src/data/setupPlans.js";
import { getMovingGuide } from "../src/data/jaipurMovingGuides.js";
import { driverRates } from "./driver-rates.mjs";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { JAIPUR_APPLIANCE_COVER_SIZES, hasJaipurApplianceCover, jaipurApplianceEditorial, blogCoverAlt, articleFaqsForBlog, buildBlogSeo, serializeSchema, INDEX_ARTICLE, isPrioritySeoBlog, isJaipurLocalBlog } from "../src/utils/blogSeo.js";
import { addJaipurJournalGuides } from "../src/data/jaipurJournalGuides.js";
import { getJaipurApplianceGuide } from "../src/data/jaipurApplianceGuides.js";
import { redirectedBlogSlugs } from "../src/data/blogRedirects.js";
import { PUBLIC } from "../src/data/routeSeo.js";
import { blogBlocks, blogContentWithoutFaq, inlineParts } from "../src/utils/blogContent.js";

import { serviceForArticle, relatedBlogsForArticle } from "../src/utils/blogRelations.js";

export const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
export const renderInline = text => inlineParts(text).map(part => part.href ? `<a href="${escapeHtml(part.href)}"${/^https?:\/\//i.test(part.href) ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(part.text)}</a>` : escapeHtml(part.text)).join("");
export const renderBody = content => blogBlocks(content).map(block => block.type === "heading" ? `<h${block.level} id="${block.id}">${renderInline(block.text)}</h${block.level}>` : `<p>${renderInline(block.text)}</p>`).join("\n");
const renderContents = content => {
  const sections = blogBlocks(content).filter(block => block.type === "heading" && block.level === 2);
  if (sections.length < 2) return "";
  return `<nav aria-label="In this guide"><h2>In this guide</h2><ul>${sections.map(section => `<li><a href="#${section.id}">${escapeHtml(section.text)}</a></li>`).join("")}</ul></nav>`;
};
const tag = (name, content, property = false) => content ? `<meta ${property ? "property" : "name"}="${name}" content="${escapeHtml(content)}" data-rh="true">` : "";
export function snapshotHtml(template, seo, body, data) {
  const head = `<title data-rh="true">${escapeHtml(seo.title)}</title>
<link rel="canonical" href="${escapeHtml(seo.canonical)}" data-rh="true">
${tag("description", seo.description)}${tag("robots", INDEX_ARTICLE)}
${tag("og:type", data.blog ? "article" : "website", true)}${tag("og:title", seo.title, true)}${tag("og:description", seo.description, true)}${tag("og:url", seo.canonical, true)}${tag("og:image", seo.imageUrl, true)}${getMovingGuide(data.slug) ? tag("og:image:alt", data.blog.imageAlt, true) + tag("og:image:width", "1200", true) + tag("og:image:height", "675", true) + tag("twitter:image:alt", data.blog.imageAlt) : ""}${tag("og:site_name", "LocalPintu", true)}
${tag("article:published_time", seo.published, true)}${tag("article:modified_time", seo.modified, true)}
${tag("twitter:card", "summary_large_image")}${tag("twitter:title", seo.title)}${tag("twitter:description", seo.description)}${tag("twitter:image", seo.imageUrl)}
${seo.imageUrl && seo.imageSrcSet ? `<link rel="preload" as="image" href="${escapeHtml(seo.imageUrl)}" imagesrcset="${escapeHtml(seo.imageSrcSet)}" imagesizes="${escapeHtml(seo.imageSizes)}" fetchpriority="high">` : ""}
<script type="application/ld+json" data-rh="true">${serializeSchema(seo.schemas)}</script>
<style>#app-loader{display:none!important}.blog-snapshot{max-width:900px;margin:auto;padding:24px;font:17px/1.7 system-ui,sans-serif;color:#262326;background:#fff}.blog-snapshot a{color:#914319;text-decoration:underline}.blog-snapshot img{display:block;max-width:100%;height:auto}.blog-snapshot h1{font-size:clamp(28px,5vw,44px);line-height:1.2}.blog-snapshot h2{line-height:1.3;margin-top:32px}.blog-snapshot nav{margin-bottom:20px}.blog-snapshot li{margin:12px 0}.blog-floating-contact{position:fixed;z-index:90;right:max(22px,env(safe-area-inset-right));bottom:max(100px,env(safe-area-inset-bottom));display:grid;gap:14px}.blog-floating-contact__button{position:relative;display:grid;width:58px;height:58px;place-items:center;border:2px solid rgba(255,255,255,.92);border-radius:50%;color:#fff!important;box-shadow:0 8px 24px rgba(36,36,40,.2);text-decoration:none!important;transition:transform .2s ease,box-shadow .2s ease}.blog-floating-contact__button:hover,.blog-floating-contact__button:focus-visible{transform:translateY(-3px) scale(1.04);box-shadow:0 12px 28px rgba(36,36,40,.26)}.blog-floating-contact__button:focus-visible{outline:3px solid #242428;outline-offset:4px}.blog-floating-contact__button--whatsapp{background:#20bd5a}.blog-floating-contact__button--call{background:#ed742d}.blog-floating-contact__button svg{position:relative;z-index:1;width:25px;height:25px}.blog-floating-contact__pulse{position:absolute;inset:-5px;border:2px solid currentColor;border-radius:50%;opacity:.5;animation:blog-contact-pulse 2.2s ease-out infinite;pointer-events:none}.blog-floating-contact__button--whatsapp .blog-floating-contact__pulse{color:#20bd5a}.blog-floating-contact__button--call .blog-floating-contact__pulse{color:#ed742d;animation-delay:1.1s}.blog-floating-contact__label{position:absolute;right:68px;padding:8px 11px;border-radius:9px;color:#fff;background:#242428;font-size:11px;font-weight:800;white-space:nowrap;opacity:0;transform:translateX(5px);transition:opacity .18s ease,transform .18s ease;pointer-events:none}.blog-floating-contact__button:hover .blog-floating-contact__label,.blog-floating-contact__button:focus-visible .blog-floating-contact__label{opacity:1;transform:translateX(0)}@keyframes blog-contact-pulse{0%{opacity:.55;transform:scale(.82)}75%,100%{opacity:0;transform:scale(1.35)}}@media(max-width:680px){.blog-floating-contact{right:max(15px,env(safe-area-inset-right));bottom:max(22px,env(safe-area-inset-bottom));gap:12px}.blog-floating-contact__button{width:54px;height:54px}.blog-floating-contact__label{right:64px}}@media(prefers-reduced-motion:reduce){.blog-floating-contact__pulse{animation:none;opacity:.2}.blog-floating-contact__button{transition:none}}</style>`;
  let output = template.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/<(?:meta|link)\b[^>]*data-rh="true"[^>]*>/gi, "")
    .replace("</head>", `${head}</head>`)
    .replace('<div id="root"></div>', `<div id="root" data-blog-snapshot="true"><main class="blog-snapshot">${body}</main></div>`)
    .replace("</body>", `<script type="application/json" id="blog-snapshot-data">${serializeSchema(data)}</script></body>`);
  const contactPolish = `<style>.blog-floating-contact{bottom:max(100px,env(safe-area-inset-bottom));gap:15px}.blog-floating-contact__button{isolation:isolate;width:60px;height:60px;box-shadow:0 11px 28px rgba(36,36,40,.18),inset 0 1px 0 rgba(255,255,255,.48);animation:blog-contact-float 4.2s ease-in-out infinite;transition:transform .24s cubic-bezier(.2,.8,.2,1),box-shadow .24s ease}.blog-floating-contact__button:before{position:absolute;z-index:-1;inset:-7px;border:1px solid currentColor;border-radius:50%;content:"";opacity:.42;animation:blog-contact-aura 2.8s ease-out infinite;pointer-events:none}.blog-floating-contact__button:after{position:absolute;top:4px;left:11px;width:36px;height:17px;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,0));content:"";pointer-events:none}.blog-floating-contact__button--whatsapp{background:linear-gradient(145deg,#31d77a 0%,#20bd5a 48%,#0c8f46 100%)}.blog-floating-contact__button--call{background:linear-gradient(145deg,#ff9b50 0%,#ed742d 52%,#c84d1c 100%);animation-delay:.65s}.blog-floating-contact__button svg{filter:drop-shadow(0 1px 2px rgba(0,0,0,.18))}.blog-floating-contact__pulse{inset:-12px;border-width:1px;opacity:.38;animation:blog-contact-pulse 2.8s cubic-bezier(.16,1,.3,1) infinite}.blog-floating-contact__button--call .blog-floating-contact__pulse{animation-delay:1.4s}@keyframes blog-contact-pulse{0%{opacity:.42;transform:scale(.76)}80%,100%{opacity:0;transform:scale(1.18)}}@keyframes blog-contact-aura{0%,100%{opacity:.25;transform:scale(.94)}50%{opacity:.62;transform:scale(1.03)}}@keyframes blog-contact-float{0%,100%{translate:0 0}50%{translate:0 -2px}}@media(max-width:680px){.blog-floating-contact{right:max(14px,env(safe-area-inset-right));bottom:calc(96px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:10px;padding:6px;border:1px solid rgba(255,255,255,.82);border-radius:999px;background:rgba(255,255,255,.78);box-shadow:0 12px 34px rgba(32,20,36,.16),inset 0 1px 0 #fff;backdrop-filter:blur(16px) saturate(150%);-webkit-backdrop-filter:blur(16px) saturate(150%)}.blog-floating-contact__button{width:48px;height:48px}.blog-floating-contact__button:after{top:3px;left:9px;width:29px;height:14px}.blog-floating-contact__button svg{width:22px;height:22px}.blog-floating-contact__pulse{inset:-9px}.blog-floating-contact__label{display:none}}@media(prefers-reduced-motion:reduce){.blog-floating-contact__pulse,.blog-floating-contact__button:before,.blog-floating-contact__button{animation:none!important;opacity:1!important}.blog-floating-contact__button{transition:none!important}}</style>`;
  output = output.replace("</head>", `${contactPolish}</head>`);
  const isDriverGuide = data.blog?.category === "Driver Service";
  const isStaticAppliance = hasJaipurApplianceCover(data.slug) || setupPlanSlugs(data.slug);
  // Keep the shared storefront bundle for every blog so the static snapshot
  // upgrades to the complete React BlogDetails/Nav/Footer experience.
  const stripLegacySnapshotAssets = false;
  if (stripLegacySnapshotAssets && (data.slug === "ro-installation" || isPrioritySeoBlog(data.slug) || isDriverGuide || isStaticAppliance)) {
    // This article is already rendered as complete HTML. Avoid loading the full SPA
    // over it; preserve lightweight blog conversion and page-view analytics.
    output = output
      .replace(/\s*<script\b[^>]*type="module"[^>]*><\/script>/gi, "")
      .replace(/\s*<link\b[^>]*rel="modulepreload"[^>]*>/gi, "")
      .replace(/\s*<link\b[^>]*rel="preload"[^>]*as="image"[^>]*href="\/localpintu-brand-v3\.webp"[^>]*>/gi, "")
      .replace("</body>", `<script>window.gtag&&window.gtag("event","view_blog_article",${serializeSchema({ blog_slug: data.slug, blog_title: data.blog?.title })});document.addEventListener("click",function(event){var link=event.target.closest("[data-blog-event]");if(link&&window.gtag)window.gtag("event",link.dataset.blogEvent,{blog_slug:${JSON.stringify(data.slug)}});});</script></body>`);
  }
  if (stripLegacySnapshotAssets && (isDriverGuide || isStaticAppliance)) {
    output = output.replace(/\s*<link\b[^>]*rel="stylesheet"[^>]*href="\/assets\/[^"]+"[^>]*>/gi, "");
  }
  if (getMovingGuide(data.slug)) {
    // These documents are complete on first response and do not boot the SPA.
    output = output
      .replace(/<style>\s*#app-loader\{position:fixed[^<]*<\/style>/, "")
      .replace(/<style>\.blog-floating-contact\{bottom:max[^<]*<\/style>/, "")
      .replace(/<div id="app-loader"[\s\S]*?(?=<div id="root" data-blog-snapshot)/, "")
      .replace('link.dataset.blogEvent,{blog_slug:', 'link.dataset.blogEvent,{placement:link.dataset.placement||"article",blog_slug:')
      .replace(/<link\b[^>]*rel="preconnect"[^>]*>/gi, "")
      .replace("</head>", `<style>
        .blog-snapshot{box-sizing:border-box;overflow-wrap:anywhere;padding-bottom:108px}
        .blog-snapshot article>p:first-of-type{border-left:4px solid #a35024;padding-left:16px;font-size:1.1em}
        .blog-snapshot [aria-label="Service estimate"]{background:#f9f5ef;padding:18px;border-radius:12px;margin:24px 0}
        .blog-snapshot [aria-label="Service estimate"] h2{margin:0;font-size:1.18em}
        .blog-snapshot .blog-floating-contact__button,.blog-floating-contact__button{animation:none!important}.blog-snapshot summary{cursor:pointer;padding:12px 0;font-weight:600}
        .blog-snapshot details{border-bottom:1px solid #ddd}
        .blog-snapshot [data-blog-event="book_service_click"]{display:inline-block;background:#763512;color:white;padding:10px 16px;border-radius:8px}
        @media(max-width:680px){.blog-floating-contact{display:flex;bottom:12px;right:12px}.blog-snapshot{padding:16px 16px 100px}}
        @media(prefers-reduced-motion:reduce){.blog-floating-contact *{animation:none!important}}
      </style></head>`);
  }
  // Only normalize links to public directories. Preserve queries and fragments.
  return output.replace(/(<a\b[^>]*?\bhref="\/(?:blogs(?:\/[a-z0-9-]+)?|applications\/[a-z0-9-]+|services\/[a-z0-9-]+|about|contact|faqs))(?=["?#])/gi, "$1/");

}
const publicFields = blog => Object.fromEntries(["_id", "slug", "title", "excerpt", "content", "image", "imageAlt", "category", "metaTitle", "metaDescription", "focusKeyword", "secondaryKeywords", "createdAt", "updatedAt", "publishedAt"].filter(key => blog[key] !== undefined).map(key => [key, blog[key]]));
export async function buildBlogSnapshots() {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const env = { ...loadEnv("production", root, "VITE_"), ...process.env };
  const site = (env.VITE_SITE_URL || "https://localpintu.com").replace(/\/$/, "");
  const api = (env.VITE_API_BASE_URL || "https://api.localpintu.com/api").replace(/\/$/, "");
  const dist = join(root, "dist");
  const template = await readFile(join(dist, "index.html"), "utf8");
  if (!template.includes('<div id="root"></div>')) throw new Error("Blog snapshot: app root was not found");
  const get = async path => {
    let error;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(`${api}${path}`, { signal: AbortSignal.timeout(20000) });
        if (!response.ok) throw new Error(`Blog snapshot ${path}: HTTP ${response.status}`);
        return await response.json();
      } catch (cause) { error = cause; }
    }
    throw error;
  };
  const { servicePlans } = await get("/service-plans?view=storefront");
  const listing = await get("/blogs");
  if (!Array.isArray(listing.blogs)) throw new Error("Blog snapshot: invalid public listing");
  const entries = addJaipurJournalGuides(listing.blogs).filter(blog => blog.isActive !== false && blog.slug && !redirectedBlogSlugs.has(blog.slug));
  const curatedImages = JSON.parse(await readFile(join(root, "src/data/blogImages.json"), "utf8"));
  const articles = [];
  const publicImageFiles = await readdir(join(dist, "blog-images"));
  const responsiveBlogSlugs = [...new Set(["ro-installation", ...Object.keys(JSON.parse(await readFile(join(root, "src/data/blogSeoTargetsNov2026.json"), "utf8"))), ...publicImageFiles.map((filename) => filename.match(/^(.+)-(480|800|1200)\.webp$/)?.[1]).filter(Boolean)])]
    .filter((slug) => [480, 800, 1200].every((width) => publicImageFiles.includes(`${slug}-${width}.webp`)));
  const responsiveImages = Object.fromEntries(responsiveBlogSlugs.map(slug => [slug, Object.fromEntries([480, 800, 1200].map(width => {
    const filename = `${slug}-${width}.webp`;
    if (!publicImageFiles.includes(filename)) throw new Error(`Missing optimized blog image for ${slug} (${width}px).`);
    return [width, `/blog-images/${filename}`];
  }))]));
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(4, entries.length) }, async () => {
    while (cursor < entries.length) {
      const entry = entries[cursor++];
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) throw new Error(`Unsafe blog slug: ${entry.slug}`);
      const blog = entry.content && !entry._id ? entry : (await get(`/blogs/slug/${encodeURIComponent(entry.slug)}`)).blog;
      if (!blog || blog.slug !== entry.slug || blog.isActive === false) throw new Error(`Blog changed during build: ${entry.slug}`);
      const applianceGuide = getJaipurApplianceGuide(blog.slug);
      articles.push(publicFields({ ...blog, ...applianceGuide, image: curatedImages[blog.slug] || applianceGuide?.image || blog.image }));
    }
  }));
  articles.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  for (const blog of articles) {
    const isRoInstallation = blog.slug === "ro-installation";
    const isSeoTarget = isPrioritySeoBlog(blog.slug);
    const isTrackedSeoBlog = true;
    const responsiveImage = responsiveImages[blog.slug];
    if (!responsiveImage) throw new Error(`Missing local hero image for active blog ${blog.slug}.`);
    const proxySrcSet = !responsiveImage && /\/api\/blogs\/[^/]+\/image(?:\?|$)/.test(blog.image || "")
      ? [480, 800, 1200].map((width) => { const url = new URL(blog.image); url.searchParams.set("format", "webp"); url.searchParams.set("width", String(width)); return `${url.href} ${width}w`; }).join(", ")
      : undefined;
    const imageSrcSet = responsiveImage ? Object.entries(responsiveImage).map(([width, url]) => `${url} ${width}w`).join(", ") : proxySrcSet;
    const imageSizes = getMovingGuide(blog.slug) ? "(max-width: 680px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 48px), 852px" : hasJaipurApplianceCover(blog.slug) ? JAIPUR_APPLIANCE_COVER_SIZES : "(max-width: 680px) calc(100vw - 30px), (max-width: 1200px) 92vw, 1200px";
    const image = responsiveImage ? `${site}${responsiveImage[1200]}` : blog.image;
    const seo = buildBlogSeo(blog, image, site, imageSrcSet, imageSizes);
    const related = relatedBlogsForArticle(blog, articles);
    const service = serviceForArticle(blog);
    const isDriverGuide = blog.category === "Driver Service";
    const faq = isTrackedSeoBlog ? `<section aria-labelledby="article-faq"><h2 id="article-faq">Frequently asked questions</h2>${articleFaqsForBlog(blog).map(item => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("")}</section>` : "";
    const summary = rateSummary(blog.slug, servicePlans);
    const pricing = summary ? `<section aria-label="Service estimate"><h2>${escapeHtml(summary.heading)}</h2>${summary.rates.length ? "<ul>" + summary.rates.map(rate => "<li>" + escapeHtml(rate) + "</li>").join("") + "</ul>" : ""}<p>${escapeHtml(summary.note)}</p><a href="${escapeHtml(service.to)}" data-blog-event="book_service_click" data-placement="estimate">${isDriverGuide ? "Check driver availability" : "Check plans for your pincode"}</a></section>` : "";
    const editorial = jaipurApplianceEditorial(blog.slug, service.label);
    const authorBio = isTrackedSeoBlog ? `<p><strong>About the author:</strong> ${escapeHtml(editorial?.bio || "LocalPintu Editorial Team prepares Jaipur home-service booking guides using published service scope, product instructions and cited references where included.")} <a href="/about">About LocalPintu</a>.</p>` : "";
    const bookLink = "/applications/appliance-repair?category=water-purifier&child=water-purifier-installation-and-uninstallation";
    const conversionCta = `<section><h2>${isRoInstallation ? "Book RO installation in Jaipur" : isDriverGuide || summary || service.bookingHeading ? escapeHtml(service.label) : `Book help for ${escapeHtml(blog.title)}`}</h2><p>Check pincode coverage and appointment availability, and confirm the selected service plan scope before approving work.</p><p><a data-blog-event="book_service_click" href="${isRoInstallation ? bookLink : escapeHtml(service.to)}">${escapeHtml(editorial?.bookingLabel || (isDriverGuide ? "Check driver availability" : setupPlanSlugs(blog.slug) ? "Check service options" : "Book Service"))}</a> &#183; <a data-blog-event="whatsapp_click" href="https://wa.me/917023320977?text=${encodeURIComponent(`Hi LocalPintu, I want to book service for ${blog.title}`)}" target="_blank" rel="noopener noreferrer">WhatsApp LocalPintu</a> &#183; <a href="tel:+917023320977">Call +91 70233 20977</a></p></section>`;
    const floatingContact = `<nav class="blog-floating-contact" aria-label="Contact LocalPintu"><a class="blog-floating-contact__button blog-floating-contact__button--whatsapp" href="https://wa.me/917023320977?text=${encodeURIComponent(`Hi LocalPintu, I need help with ${blog.title}`)}" target="_blank" rel="noopener noreferrer" aria-label="Chat with LocalPintu on WhatsApp" title="Chat on WhatsApp" data-blog-event="whatsapp_click"><span class="blog-floating-contact__pulse" aria-hidden="true"></span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.1 7.6L3 21l1.9-5.7A8.4 8.4 0 1 1 21 11.5Z"/><path d="M9 9.5c.4 2 2 3.6 4 4l1-1 2 1c-.2 1.2-1 2-2.2 2-3.4-.4-6.2-3.2-6.6-6.6 0-1.2.8-2 2-2.2l1 2-1.2.8Z"/></svg><span class="blog-floating-contact__label">WhatsApp</span></a><a class="blog-floating-contact__button blog-floating-contact__button--call" href="tel:+917023320977" aria-label="Call LocalPintu at +91 70233 20977" title="Call +91 70233 20977" data-blog-event="call_click"><span class="blog-floating-contact__pulse" aria-hidden="true"></span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.68 2.8a2 2 0 0 1-.45 2.11L8.07 9.93a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.11-.45c.9.33 1.84.56 2.8.68A2 2 0 0 1 22 16.92z"/></svg><span class="blog-floating-contact__label">Call now</span></a></nav>`;
    const imageElement = seo.imageUrl ? `<img${hasJaipurApplianceCover(blog.slug) ? ' style="width:100%;max-width:880px;height:auto;object-fit:contain;margin-inline:auto"' : ""} src="${escapeHtml(seo.imageUrl)}"${imageSrcSet ? ` srcset="${escapeHtml(imageSrcSet)}" sizes="${escapeHtml(imageSizes)}"` : ""} alt="${escapeHtml(blogCoverAlt(blog))}" width="1200" height="${getMovingGuide(blog.slug) ? 675 : 750}" fetchpriority="high" decoding="async">` : "";
    const body = `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blogs">Journal</a></nav><article><h1>${escapeHtml(blog.title)}</h1><p>${escapeHtml(blog.excerpt)}</p><p>By <a href="/about">${escapeHtml(seo.author.name)}</a>${seo.published ? ` &#183; <time datetime="${seo.published}">${escapeHtml(seo.published.slice(0, 10))}</time>` : ""}${seo.modified && seo.modified !== seo.published ? ` &#183; Updated <time datetime="${seo.modified}">${escapeHtml(seo.modified.slice(0, 10))}</time>` : ""} &#183; ${seo.minutes} min read</p>${authorBio}${imageElement}${pricing}${["hire-driver-in-jaipur", "hourly-driver-hire-in-jaipur"].includes(blog.slug) ? driverRates(servicePlans, blog.slug) : ""}${isJaipurLocalBlog(blog) ? renderContents(blogContentWithoutFaq(blog.content)) : ""}${renderBody(blogContentWithoutFaq(blog.content) || blog.excerpt)}${conversionCta}${faq}</article>${floatingContact}<nav aria-label="Related guides"><h2>Related guides</h2><ul>${related.map(item => `<li><a href="/blogs/${item.slug}">${escapeHtml(item.title)}</a></li>`).join("")}</ul><a href="/blogs">All home-care guides</a> &#183; <a href="${escapeHtml(service.to)}">${escapeHtml(service.label)}</a></nav>`;
    const dir = join(dist, "blogs", blog.slug); await mkdir(dir, { recursive: true });
    await writeFile(join(dir, "index.html"), snapshotHtml(template, seo, body, { slug: blog.slug, blog }));
  }
  const blogs = articles.map(({ content, ...blog }) => blog);
  const canonical = `${site}/blogs/`;
  const seo = { ...PUBLIC["/blogs"], canonical, imageUrl: `${site}/localpintu-brand-v3.png`, schemas: [{ "@context": "https://schema.org", "@type": "CollectionPage", url: canonical, name: "LocalPintu Home Care Journal", mainEntity: { "@type": "ItemList", itemListElement: blogs.map((blog, index) => ({ "@type": "ListItem", position: index + 1, name: blog.title, url: `${site}/blogs/${blog.slug}/` })) } }] };
  await mkdir(join(dist, "blogs"), { recursive: true });
  await writeFile(join(dist, "blogs", "index.html"), snapshotHtml(template, seo, `<nav><a href="/">Home</a></nav><h1>Home care and appliance repair guides</h1><ul>${blogs.map(blog => `<li><h2><a href="/blogs/${blog.slug}">${escapeHtml(blog.title)}</a></h2><p>${escapeHtml(blog.excerpt)}</p></li>`).join("")}</ul>`, { slug: "/blogs", blogs }));
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${articles.map(blog => {
    const seo = buildBlogSeo(blog, responsiveImages[blog.slug][1200], site);
    return `<url><loc>${escapeHtml(seo.canonical)}</loc>${seo.modified ? `<lastmod>${seo.modified}</lastmod>` : ""}${isJaipurLocalBlog(blog) && seo.imageUrl ? `<image:image><image:loc>${escapeHtml(seo.imageUrl)}</image:loc></image:image>` : ""}</url>`;
  }).join("")}</urlset>`;
  await writeFile(join(dist, "blog-sitemap.xml"), xml);
  const robots = await readFile(join(dist, "robots.txt"), "utf8");
  await writeFile(join(dist, "robots.txt"), `${robots}\nSitemap: ${site}/blog-sitemap.xml\n`);
  console.log(`Blog snapshots: ${articles.length} articles, journal and blog sitemap generated. API failure aborts deployment instead of publishing incomplete snapshots.`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildBlogSnapshots();
