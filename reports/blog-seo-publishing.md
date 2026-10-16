# Blog SEO publishing

`npm run build` creates the application and then generates visible HTML for every active public blog plus the journal. The same article text is embedded as initial React data; the page still checks the live API after opening. There is no bot-specific response or hidden keyword text.

- Each article has one canonical URL, article metadata, BlogPosting and breadcrumb schema.
- Markdown `##` / `###` headings and `[label](https://...)` or internal links are supported as text-safe content. Arbitrary HTML is not executed.
- `dist/blog-sitemap.xml` includes all public article URLs and real modification dates. The built robots.txt points to it.
- Keep the existing non-forced SPA fallback. Static `/blogs/<slug>/index.html` files must be served before the SPA fallback (Netlify's existing `_redirects` allows existing files).
- API outages fail snapshot generation rather than replacing a complete deployment with missing article HTML.

## Content changes and deployment

After adding, editing, unpublishing or deleting an article, rebuild/redeploy the frontend to refresh the initial HTML and blog sitemap. Client-side visits revalidate against the public API, but non-JavaScript readers see the last deployment's snapshot until that rebuild. No build hook or new credentials are configured by this change.

## Checks

Run `npm run test:blog-seo` for metadata, parser and safe snapshot tests. Run `npm run seo:audit:blogs` for public API metadata and content gaps. The audit intentionally fails when existing articles have no original body; it does not fabricate a passing SEO score.

The October 2026 change was browser-tested with JavaScript disabled, public APIs unavailable, mobile rendering, tracking query strings, missing articles and navigation away from an article. Google Search Console indexing and rankings remain external checks. After deployment inspect representative article URLs and submit `https://localpintu.com/blog-sitemap.xml` in Search Console.
