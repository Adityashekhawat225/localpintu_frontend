import { plainBlogText } from "./blogContent.js";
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

export function buildBlogSeo(blog, image, site = BLOG_SITE) {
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
  return { title, description, canonical, imageUrl, published, modified, keywords, author, minutes, schemas };
}
