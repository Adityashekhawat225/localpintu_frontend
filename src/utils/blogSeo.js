import { plainBlogText } from "./blogContent.js";
import seoTargets from "../data/blogSeoTargetsNov2026.json" with { type: "json" };
export const BLOG_SITE = (import.meta.env?.VITE_SITE_URL || "https://localpintu.com").replace(/\/$/, "");
export const INDEX_ARTICLE = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const text = (value) => String(value || "").replace(/\s+/g, " ").trim();
export const absoluteUrl = (value, site = BLOG_SITE) => {
  if (!value) return undefined;
  try {
    const url = new URL(value, `${site}/`);
    return /^https?:$/.test(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
};
const isoDate = (value) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};
export const articleParagraphs = (blog) => String(blog?.content || blog?.excerpt || "").split(/\n+/).map((part) => part.trim()).filter(Boolean);
export const serializeSchema = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
export const isPrioritySeoBlog = (blogOrSlug) => Boolean(seoTargets[typeof blogOrSlug === "string" ? blogOrSlug : blogOrSlug?.slug]);
const localAreaForBlog = (blog) => blog?.slug === "geyser-installation-in-mansarovar" ? "Mansarovar, Jaipur" : blog?.slug === "washing-machine-repair-vaishali-nagar" ? "Vaishali Nagar, Jaipur" : "Jaipur";

export function articleFaqsForBlog(blog) {
  const targetFaqs = seoTargets[blog?.slug]?.faqs;
  if (targetFaqs) return targetFaqs;
  if (blog?.slug === "ro-installation") return [
    { question: "What should I check before RO installation in Jaipur?", answer: "Find the purifier brand, exact model number and manual. Check the proposed location against that model's water, drain, power, mounting and clearance requirements, then confirm pincode and appointment availability." },
    { question: "Does RO installation include extra plumbing or spare parts?", answer: "Not automatically. The LocalPintu Water Purifier Installation plan states that extra work and spare parts are quoted separately after inspection. Ask for the scope and estimate before approving additions." },
    { question: "Can I shift an existing RO purifier to a new Jaipur address?", answer: "Relocation may require separate removal, transport and fitting work. Share both addresses and the purifier model, then confirm the available plan and site requirements for the destination." },
    { question: "Do all RO purifiers need the same water pressure or flushing time?", answer: "No. Follow the limits and first-use instructions in your exact model's manual. Manufacturer instructions vary by product, so another purifier's specifications are not universal." },
  ];
  return [
    { question: `What should I check before arranging ${text(blog?.title).toLowerCase()} help?`, answer: "Note the exact issue, when it started, and any recent changes. Stop using equipment if there is smoke, sparking, overheating or exposed wiring." },
    { question: "When is professional diagnosis recommended?", answer: "Arrange professional diagnosis when basic safe checks do not resolve the issue, the fault returns, a component needs opening, or electrical, gas, refrigerant or sealed-system work may be involved." },
    { question: "How can I avoid unnecessary replacement costs?", answer: "Ask for the diagnosed cause and an itemised estimate before approving parts. Similar symptoms can have different causes, so testing should happen before replacement." },
  ];
}

export function buildBlogSeo(blog, image, site = BLOG_SITE, imageSrcSet, imageSizes) {
  const canonical = `${site}/blogs/${encodeURIComponent(blog.slug)}`;
  const title = text(blog.metaTitle) || `${text(blog.title)} | LocalPintu`;
  const sourceDescription = text(blog.metaDescription) || text(blog.excerpt) || text(blog.content);
  const description = sourceDescription.length > 170 ? `${sourceDescription.slice(0, 167).replace(/\s+\S*$/, "")}…` : sourceDescription;
  const imageUrl = absoluteUrl(image, site);
  const published = isoDate(blog.publishedAt || blog.createdAt);
  const modified = isoDate(blog.updatedAt) || published;
  const keywords = [...new Set([blog.focusKeyword, ...String(blog.secondaryKeywords || "").split(","), blog.category].map(text).filter(Boolean))];
  const paragraphs = articleParagraphs(blog);
  const wordCount = plainBlogText(paragraphs.join("\n")).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 220));
  const author = blog.author?.name
    ? { "@type": "Person", name: text(blog.author.name), ...(absoluteUrl(blog.author.url, site) ? { url: absoluteUrl(blog.author.url, site) } : {}) }
    : { "@type": "Organization", name: "LocalPintu Editorial Team", url: `${site}/about` };
  const schemas = [
    {
      "@context": "https://schema.org", "@type": "BlogPosting", "@id": `${canonical}#article`,
      url: canonical, headline: text(blog.title), description,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      ...(imageUrl ? { image: [imageUrl] } : {}),
      ...(isPrioritySeoBlog(blog) ? { contentLocation: { "@type": "Place", name: localAreaForBlog(blog), containedInPlace: { "@type": "City", name: "Jaipur", containedInPlace: { "@type": "State", name: "Rajasthan" } } }, about: { "@type": "Thing", name: text(blog.focusKeyword || blog.title) } } : {}),
      ...(isPrioritySeoBlog(blog) ? { citation: [...new Set([...String(blog.content || "").matchAll(/\[[^\]]+\]\((https?:\/\/[^)]+)\)/g)].map((match) => match[1]))] } : {}),
      ...(published ? { datePublished: published } : {}),
      ...(modified ? { dateModified: modified } : {}),
      author, publisher: { "@type": "Organization", name: "LocalPintu", url: site, logo: { "@type": "ImageObject", url: `${site}/localpintu-brand-v3.png` } },
      articleSection: text(blog.category) || "Home care", keywords,
      wordCount, timeRequired: `PT${minutes}M`, inLanguage: "en-IN", isAccessibleForFree: true,
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": `${canonical}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site },
        { "@type": "ListItem", position: 2, name: "Blogs", item: `${site}/blogs` },
        { "@type": "ListItem", position: 3, name: text(blog.title), item: canonical },
      ],
    },
  ];
  if (isPrioritySeoBlog(blog)) {
    schemas.push({
      "@context": "https://schema.org", "@type": "Organization", "@id": `${site}/#business`,
      name: "LocalPintu", url: site, email: "info@localpintu.com", telephone: "+91 70233 20977",
      logo: { "@type": "ImageObject", url: `${site}/localpintu-brand-v3.webp` },
      areaServed: { "@type": "Place", name: localAreaForBlog(blog), containedInPlace: { "@type": "City", name: "Jaipur", containedInPlace: { "@type": "State", name: "Rajasthan" } } },
    });
    schemas.push({
      "@context": "https://schema.org", "@type": "FAQPage", "@id": `${canonical}#faq`,
      mainEntity: articleFaqsForBlog(blog).map(({ question, answer }) => ({
        "@type": "Question", name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    });
  }
  return { title, description, canonical, imageUrl, imageSrcSet, imageSizes, published, modified, keywords, author, minutes, schemas };
}
