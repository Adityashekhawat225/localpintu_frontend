# Blog images, recommendations and loading release

The five October guide covers reuse the established branded category artwork as 1200×675 WebP files. Combined transfer size is 316,170 bytes (about 87% below the previous five API images). The image-only migration has been applied to the public database and verified through the live image API.

All article pages now include relevant service links, contextual further reading and the booking phone link. The static article HTML contains matching service/phone links and topic-ranked related guides. Existing article text is preserved. AMC guides match appliance plans; disabled or incomplete service hierarchies remain excluded. Loading, failure/retry and no-match states are visible.

The public frontend shares catalogue requests without timestamp cache-busting or customer authorization headers. Backend catalogue lists have a 15-second memory cache, invalidated on catalogue/pricing writes; authenticated and query-specific reads bypass it. Blog reads use a bounded 30-second cache with concurrent request deduplication and invalidation after blog edits. Booking/checkout calculations are unchanged.

Embedded service-plan/blog artwork supports cached WebP conversion. The image cache is capped at 24 MiB. Original image responses remain supported, and unsupported uploads fall back to their original format. Remote image URLs remain redirects.

## Deployment

1. Pull the Backend main branch, run `npm ci --omit=dev` on the server (Sharp must install for that server's OS), and restart the existing Backend process.
2. Pull the Frontend main branch, run `npm ci` and `npm run build`, then deploy the entire `dist` directory, including `dist/blogs`, `dist/media/blogs` and `dist/blog-sitemap.xml`.
3. Use the existing Nginx `try_files $uri $uri/ /index.html` configuration. Purge any hosting/CDN HTML cache after deployment.
4. Check an old guide, a new washing-machine guide, the four footer social links and a service-plan image with `?format=webp`. Blog image URLs should use HTTPS and a version query.

No admin-panel rebuild or manual blog editing is needed. GitHub push alone does not deploy this Nginx-hosted site unless hosting automation is configured. The API cache and conversion changes require the Backend restart; footer/link/UI changes require the Frontend deployment. Search ranking and indexing timing cannot be guaranteed.

Validation: production build generated 49 active article snapshots; SEO/parser/relation checks, changed-file ESLint, 14 backend cache/image/pricing/route tests, and browser checks for API failure/retry, matching plans, optimized covers, phone/social links and API-down snapshots.
