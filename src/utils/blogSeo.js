import { setupPlanSlugs } from "../data/setupPlans.js";
import { publicPageUrl } from "./routeSeoPolicy.js";
import { plainBlogText } from "./blogContent.js";
import { businessSchema, BUSINESS_DEFAULTS } from "./businessSeo.js";
import seoTargets from "../data/blogSeoTargetsNov2026.json" with { type: "json" };
import applianceCovers from "../data/jaipurApplianceCovers.json" with { type: "json" };
import { localBlogSearchCopy } from "../data/localBlogSearchCopy.js";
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
export const isJaipurLocalBlog = ({ slug, focusKeyword, category } = {}) => {
  if (Object.hasOwn(applianceCovers, slug) || category === "Driver Service" || setupPlanSlugs(slug)) return true;
  const localityTarget = /^(?:Washing Machine Repair|RO Service|Fridge Repair|Microwave Repair|Geyser Repair) in (?:Mansarovar|Vaishali Nagar|Malviya Nagar|Jagatpura|Raja Park) Jaipur$/;
  return localityTarget.test(focusKeyword || "") && Boolean(slug?.startsWith(`${focusKeyword.toLowerCase().replaceAll(" ", "-")}-`));
};
export const blogCoverAlt = (blog) => applianceCovers[blog.slug] || blog.imageAlt || `${blog.title} | LocalPintu Jaipur home-service guide`;
export const hasJaipurApplianceCover = (slug) => Object.hasOwn(applianceCovers, slug);
export const JAIPUR_APPLIANCE_COVER_SIZES = "(max-width: 930px) calc(100vw - 48px), 880px";
export function jaipurApplianceEditorial(slug, serviceLabel) {
  if (setupPlanSlugs(slug)) return {
    bio: "The LocalPintu Editorial Team compares Jaipur booking options and explains how to plan each visit. Scenarios are illustrative and covers are AI-generated.",
    bookingLabel: slug.includes("driver") ? "Check driver availability" : "Check service options",
  };
  if (!Object.hasOwn(applianceCovers, slug)) return null;
  return {
    bio: "The LocalPintu Editorial Team uses manufacturer guidance and published booking information. Household examples and technician illustrations are illustrative. Follow the instructions for your exact model.",
    bookingLabel: `Check availability for ${serviceLabel.toLowerCase()}`,
  };
}
const localAreaForBlog = (blog) => blog?.slug === "geyser-installation-in-mansarovar" ? "Mansarovar, Jaipur" : blog?.slug === "washing-machine-repair-vaishali-nagar" ? "Vaishali Nagar, Jaipur" : "Jaipur";

export function articleFaqsForBlog(blog) {
  const targetFaqs = seoTargets[blog?.slug]?.faqs;
  if (targetFaqs) return targetFaqs;
  if (blog && isJaipurLocalBlog(blog)) {
    const faqSection = String(blog.content || "").match(/(?:^|\n)##[ \t]+Frequently asked questions[ \t]*\n([\s\S]*?)(?=\n##[ \t]|$)/i)?.[1];
    const authoredFaqs = [...(faqSection || "").matchAll(/^###[ \t]+([^\n]+)\n([\s\S]*?)(?=^###[ \t]+|(?![\s\S]))/gm)]
      .map(([, question, answer]) => ({ question: plainBlogText(question), answer: plainBlogText(answer) }))
      .filter(({ question, answer }) => question && answer);
    if (authoredFaqs.length) return authoredFaqs;
  }
  if (blog?.slug === "ro-installation") return [
    { question: "What should I check before RO installation in Jaipur?", answer: "Find the purifier brand, exact model number and manual. Check the proposed location against that model's water, drain, power, mounting and clearance requirements, then confirm pincode and appointment availability." },
    { question: "Does RO installation include extra plumbing or spare parts?", answer: "Not automatically. The LocalPintu Water Purifier Installation plan states that extra work and spare parts are quoted separately after inspection. Ask for the scope and estimate before approving additions." },
    { question: "Can I shift an existing RO purifier to a new Jaipur address?", answer: "Relocation may require separate removal, transport and fitting work. Share both addresses and the purifier model, then confirm the available plan and site requirements for the destination." },
    { question: "Do all RO purifiers need the same water pressure or flushing time?", answer: "No. Follow the limits and first-use instructions in your exact model's manual. Manufacturer instructions vary by product, so another purifier's specifications are not universal." },
  ];
  const title = text(blog?.title) || "this home service";
  const appliance = `${text(blog?.focusKeyword) || title}`;
  return [
    { question: `What details should I share when booking ${title.toLowerCase()}?`, answer: `Share your Jaipur locality and pincode, the appliance or job type, the exact symptom or work required, and when it began. For an appliance, include its brand and model if available. Confirm appointment and service availability for your address before booking.` },
    { question: `What should I confirm before approving ${appliance.toLowerCase()} work?`, answer: "Ask the technician to explain the inspection findings, proposed work, parts and labour charges, and any exclusions before work starts. A symptom alone does not establish which component has failed." },
    { question: "What can I safely check before the visit?", answer: "Use only normal, user-accessible controls and the instructions for your exact model. Do not open appliance panels or attempt electrical, gas, refrigerant, plumbing or sealed-system repairs. Stop using equipment if you notice smoke, sparking, burning smell or damaged wiring." },
  ];
}

export function buildBlogSeo(blog, image, site = BLOG_SITE, imageSrcSet, imageSizes) {
  const canonical = publicPageUrl(site, `/blogs/${encodeURIComponent(blog.slug)}`);
  const focusKeyword = text(blog.focusKeyword) || text(blog.title);
  const [localTitle, localDescription] = localBlogSearchCopy[blog.slug] || [];
  const title = localTitle || text(blog.metaTitle) || `${text(blog.title)} | LocalPintu`;
  const sourceDescription = localDescription || text(blog.metaDescription) || text(blog.excerpt) || `Practical ${focusKeyword} guidance for Jaipur homes: what to check, how to prepare, and what to confirm before booking with LocalPintu.`;
  const description = sourceDescription.length > 170 ? `${sourceDescription.slice(0, 167).replace(/\s+\S*$/, "")}…` : sourceDescription;
  const imageUrl = absoluteUrl(image, site);
  const published = isoDate(blog.publishedAt || blog.createdAt);
  const modified = isoDate(blog.updatedAt) || published;
  const inferredSecondary = (hasJaipurApplianceCover(blog.slug) || setupPlanSlugs(blog.slug)) ? [] : [
    `${focusKeyword} Jaipur`, `professional ${focusKeyword}`, `${focusKeyword} booking checklist`,
  ];
  const keywords = [...new Set([focusKeyword, ...String(blog.secondaryKeywords || "").split(","), ...inferredSecondary, blog.category].map(text).filter(Boolean))];
  const paragraphs = articleParagraphs(blog);
  const wordCount = plainBlogText(paragraphs.join("\n")).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 220));
  const author = blog.author?.name
    ? { "@type": "Person", name: text(blog.author.name), ...(absoluteUrl(blog.author.url, site) ? { url: absoluteUrl(blog.author.url, site) } : {}) }
    : { "@type": "Organization", name: "LocalPintu Editorial Team", url: `${site}/about/` };
  const schemas = [
    {
      "@context": "https://schema.org", "@type": "BlogPosting", "@id": `${canonical}#article`,
      url: canonical, headline: text(blog.title), description,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      ...(imageUrl ? { image: [imageUrl] } : {}),
      ...(isPrioritySeoBlog(blog) || setupPlanSlugs(blog.slug) ? { contentLocation: { "@type": "Place", name: localAreaForBlog(blog), containedInPlace: { "@type": "City", name: "Jaipur", containedInPlace: { "@type": "State", name: "Rajasthan" } } }, about: { "@type": "Thing", name: text(blog.focusKeyword || blog.title) } } : {}),
      ...(isPrioritySeoBlog(blog) || isJaipurLocalBlog(blog) ? { citation: [...new Set([...String(blog.content || "").matchAll(/\[[^\]]+\]\((https?:\/\/[^)]+)\)/g)].map((match) => match[1]))] } : {}),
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
        { "@type": "ListItem", position: 2, name: "Blogs", item: `${site}/blogs/` },
        { "@type": "ListItem", position: 3, name: text(blog.title), item: canonical },
      ],
    },
  ];
  {
    const target = seoTargets[blog?.slug];
    const setup = setupPlanSlugs(blog.slug);
    if (target || setup) {
      schemas.push({
        "@context": "https://schema.org", "@type": "WebPage", "@id": `${canonical}#webpage`,
        url: canonical, name: title, description, inLanguage: "en-IN",
        isPartOf: { "@type": "WebSite", "@id": `${site}/#website`, url: site, name: "LocalPintu" },
        primaryImageOfPage: imageUrl ? { "@id": `${canonical}#primaryimage` } : undefined,
        breadcrumb: { "@id": `${canonical}#breadcrumb` }, mainEntity: { "@id": `${canonical}#article` },
      });
      if (imageUrl) schemas.push({
        "@context": "https://schema.org", "@type": "ImageObject", "@id": `${canonical}#primaryimage`,
        url: imageUrl, contentUrl: imageUrl, ...(setup ? { width: 1200, height: 675, name: blogCoverAlt(blog) } : {}), caption: `${text(blog.title)} — LocalPintu Jaipur home-service guide`,
        representativeOfPage: true,
      });
      if (target && blog.slug !== "washing-machine-repair-in-jaipur") schemas.push({
        "@context": "https://schema.org", "@type": "Service", "@id": `${canonical}#service`,
        name: target.title, serviceType: target.keyword, description: target.description,
        provider: { "@id": `${site}/#business` }, areaServed: { "@type": "City", name: "Jaipur" },
        url: `${site}/applications/appliance-repair`,
      });
    }
    schemas.push(isJaipurLocalBlog(blog) ? {
      ...businessSchema(BUSINESS_DEFAULTS, site),
      "@type": ["Organization", "HomeAndConstructionBusiness", "LocalBusiness"],
      areaServed: { "@type": "City", name: "Jaipur" },
    } : {
      "@context": "https://schema.org", "@type": "Organization", "@id": `${site}/#business`,
      name: "LocalPintu", url: site, email: "info@localpintu.com", telephone: "+91 70233 20977",
      logo: { "@type": "ImageObject", url: `${site}/localpintu-brand-v3.webp` },
      areaServed: { "@type": "City", name: "Jaipur", containedInPlace: { "@type": "State", name: "Rajasthan" } },
    });
    if (!setup) schemas.push({
      "@context": "https://schema.org", "@type": "FAQPage", "@id": `${canonical}#faq`,
      mainEntity: articleFaqsForBlog(blog).map(({ question, answer }) => ({
        "@type": "Question", name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    });
  }
  return { title, description, canonical, imageAlt: blogCoverAlt(blog), imageUrl, imageSrcSet, imageSizes, published, modified, keywords, author, minutes, schemas };
}
