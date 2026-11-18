# Priority blog SEO audit — 18 November 2026

Scope: the 19 existing blog URLs in `src/data/blogSeoTargetsNov2026.json`. The RO low-flow article is one record and was updated once. The microwave-sparking article is inactive and excluded from the public listing and sitemap. No articles were created.

## Local build and API checks

- Production build completed; generated 64 existing blog snapshots and a sitemap. No new article records were created.
- The priority monitor passed all 19 target pages and checked 50 internal links.
- A headless-browser smoke check against the live Vite dev server passed all 19 client-rendered target pages: each showed its expected H1, all three FAQ panels, and no React error boundary or JavaScript console exception.
- Every target has a unique title, meta description, primary keyword, canonical URL, `index, follow`, one matching H1, Jaipur/locality context, direct-answer opening, four-step booking guide, H2/H3 structure, conclusion, and three visible FAQs.
- Every target has a service CTA, related-article links, author-team attribution and bio, responsive WebP image markup, and view/booking/WhatsApp analytics event markup.
- The page snapshots contain `BlogPosting`, `BreadcrumbList`, `Organization`, and visible-content-aligned `FAQPage` JSON-LD. JSON-LD parsed successfully in the monitor.
- Every article links to at least one relevant service and one related article. The rebuilt local preview returned HTTP success for all 50 distinct internal links.
- The 19 pages use 57 optimized WebP variants at 480, 800 and 1200 pixels. The previous RO installation example has three additional variants. The largest priority image is under 70 KB.
- The article references resolve to 16 distinct official/manufacturer URLs; all returned HTTP 200 in the link check. US/NZ-specific manufacturer links were replaced with India-relevant support pages.
- The generated sitemap last-modified values match each article's API `updatedAt`; the inactive microwave-sparking URL is absent from the generated sitemap.
- An individual mobile Lighthouse run on `ro-service-near-me-jaipur` scored 100/100 for Performance and SEO, with 1.39 s LCP, 0 CLS and 0 ms TBT in the local lab run.
- Weekly GitHub Actions monitoring is configured for the live site.

## Not verified or outside page-code changes

- Production `localpintu.com` is served by Nginx. The public blog URL still returns the old homepage HTML after the source commits were pushed. The new static snapshots, redirects and sitemap have not reached production because this workspace has no authenticated Nginx/aaPanel/SSH deployment access.
- Google Search Console URL inspection, indexing state, indexing requests and field Core Web Vitals were not checked; no verified Search Console access is available here. Lighthouse results are lab data for one representative page, not field CWV for all 19 pages.
- GA event markup is present, but receipt in the live analytics property cannot be confirmed before the updated page is deployed and a property-level event check is available.
- The 16 external sources are outbound citations. They are not backlinks. Genuine backlinks require independent websites to link to LocalPintu; source-code changes cannot create those links or guarantee a Google position.
- No individual expert reviewer is named because no genuine reviewer was supplied. The author remains LocalPintu Editorial Team.
