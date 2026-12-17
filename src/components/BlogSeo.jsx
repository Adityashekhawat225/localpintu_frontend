import { Helmet } from "react-helmet-async";
import { INDEX_ARTICLE, serializeSchema } from "../utils/blogSeo";
import { useBlogDocumentHead } from "../hooks/useBlogDocumentHead";

export default function BlogSeo({ seo, missing, error }) {
  useBlogDocumentHead();
  if (!seo) return <Helmet>
    <title>{missing ? "Article Not Found | LocalPintu" : error ? "Article Unavailable | LocalPintu" : "Loading Article | LocalPintu"}</title>
    {(missing || error) && <meta name="robots" content="noindex, follow" />}
  </Helmet>;
  return <Helmet>
    <title>{seo.title}</title>
    <meta name="description" content={seo.description} />
    <link rel="canonical" href={seo.canonical} />
    {seo.imageUrl && seo.imageSrcSet && <link rel="preload" as="image" href={seo.imageUrl} imageSrcSet={seo.imageSrcSet} imageSizes={seo.imageSizes} fetchPriority="high" />}
    <meta name="robots" content={INDEX_ARTICLE} />
    <meta name="author" content={seo.author.name} />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="LocalPintu" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:title" content={seo.title} />
    <meta property="og:description" content={seo.description} />
    <meta property="og:url" content={seo.canonical} />
    {seo.imageUrl && <meta property="og:image" content={seo.imageUrl} />}
    <meta property="og:image:alt" content={seo.imageAlt || seo.schemas[0].headline} />
    {seo.published && <meta property="article:published_time" content={seo.published} />}
    {seo.modified && <meta property="article:modified_time" content={seo.modified} />}
    <meta property="article:section" content={seo.schemas[0].articleSection} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={seo.title} />
    <meta name="twitter:description" content={seo.description} />
    {seo.imageUrl && <meta name="twitter:image" content={seo.imageUrl} />}
    <meta name="twitter:image:alt" content={seo.imageAlt || seo.schemas[0].headline} />
    <script type="application/ld+json">{serializeSchema(seo.schemas)}</script>
  </Helmet>;
}
