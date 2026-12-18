# Blog layout rendering fix — 18 Dec 2026

## Root cause

`scripts/prerender-blogs.mjs` removed the Vite module script and global stylesheet for selected blog slugs (`isPrioritySeoBlog`, driver guides, appliance covers and setup-plan guides). Those pages retained only the static `.blog-snapshot` HTML, so they could not mount the shared React `BlogDetails`, `Nav` and `Footer` components. Other slugs kept the assets and mounted the complete layout.

## Change

The legacy asset-stripping branch is disabled. Every individual blog snapshot now keeps the normal storefront module and stylesheet. No blog data, metadata, canonical, schema, sitemap, robots, URL or internal-link code was changed.

## Verification

- Production build: passed (`npm run build`).
- Route SEO tests: passed (`npm run test:route-seo`).
- Blog SEO tests: passed (`npm run test:blog-seo`).
- Appliance static SEO audit: 20/20 passed.
- Browser layout verification: 10/10 passed. Each page had the shared header, logo, article, CTA, floating contact controls, footer, module and stylesheet; each retained its own slug/title and self-canonical.
- Screenshots: `artifacts/blog-layout-verification/`.

Deployment was not performed.

## Live production finding (18 Dec 2026)

The live asset audit checked all 117 blog URLs: 62 had the storefront module and stylesheet, while 55 were missing both. All 117 still returned HTTP 200 with a self-canonical snapshot, confirming the problem is the deployed snapshot asset-stripping branch—not a URL redirect or blog-data mapping issue. The full raw result is `reports/live-blog-assets-audit.json`.
