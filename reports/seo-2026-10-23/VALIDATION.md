# Implementation and validation record

Date: 23 October 2026. Local changes only; production deployment, CMS publication and GSC submission were not performed.

## Completed implementation

- Shared public-route titles/descriptions in `src/data/routeSeo.js`, including explicit metadata for the two active service hubs.
- `RouteSeo.jsx` now emits one consistent robots policy for all three crawler meta tags. Campaign-only query strings remain indexable; existing category/search variants remain noindex; private-page restrictions retain precedence.
- Metadata-only trailing-slash normalization prevents `/about/` and `/blogs/` being mistaken for unknown pages. No browser URL redirect was introduced.
- Build generates initial route-specific titles, descriptions, canonicals and social titles/descriptions. Existing application body, loader, JavaScript entry points, booking UI and analytics scripts are retained. Commercial body content still requires JavaScript.
- Sitemap now follows the actual router: 5 core destinations + 2 active service hubs + 54 active articles = 61 URLs. The 77 legacy nested routes are removed from sitemap submissions only. Their URLs and existing selector redirects continue to work.
- API failure/invalid response stops sitemap generation before write; timeout, slug checks, XML escaping and valid nonfuture timestamps added.
- Nginx example and Vercel rules serve generated public route files internally. Active production hosting has not been changed or validated.

## Checks performed

| Check | Result |
|---|---|
| `npm run test:route-seo` | PASS: tracking/private/query precedence, trailing slash normalization, invalid sitemap inputs, title/canonical uniqueness, escaping, unchanged app body/analytics fixture. |
| `npm run test:blog-seo` | PASS: existing metadata/schema/snapshot serialization and related-plan cases. |
| ESLint on changed SEO JS/JSX/MJS files | PASS. |
| `npm run build` | PASS after approved sandbox escalation; initial restricted attempt failed on Vite `spawn EPERM`. Final build generated all 54 blog snapshots and public route heads. |
| `node scripts/check-built-seo.mjs` | Checks all 61 generated sitemap destinations for an HTML artifact, one matching canonical, one title, retained GTM and Ads IDs. Results saved in `build-validation.json`. |
| `node scripts/crawl-sitemap-seo.mjs` | Read-only crawl of all 138 live baseline sitemap URLs: zero HTTP/fetch failures, 55 HTTP redirects, 83 empty initial roots/homepage canonical responses. HTTP 200 does not prove a useful/indexable page. |
| `npm run lint` (entire frontend) | FAIL: two errors in untouched components listed below. No SEO-file errors. |

Pre-existing full-lint failures: `src/components/BookingFaultApproval.jsx:6` (`react-hooks/purity`, `Date.now()` during render); `src/components/Recomplaints.jsx:12` (`react-hooks/set-state-in-effect`). These were not changed because the requested scope excludes booking functionality changes.

## Limits and release gates

- No browser-rendered full-site crawl, authenticated GSC/GA4/GBP audit, current Lighthouse run, field CWV assessment or production booking was performed. Automated source/build checks are not end-to-end booking tests.
- Verify active hosting rules before release. Deploying directory-based snapshots without the internal rewrite can introduce trailing-slash redirects. Do not modify existing routes or canonical hostname to fix that.
- `scripts/audit-seo.mjs` is an older expectations-based audit; its boolean fields are not proof of actual rendering or schema eligibility. Use the saved raw evidence and actual rendered inspection for release decisions.
- Known public metadata is improved; actual service content rendering, HTTP 404 semantics, entity-aware missing-service metadata, private-route HTTP noindex and historical equity diagnosis remain in the roadmap.
- No article was deleted, redirected, noindexed, renamed or edited in the production database. Content briefs/calendar are reviewable proposals.
- No GTM, GA4, Google Ads, booking, payment, location selection, vendor, admin or technician functionality was changed.

## Repeatable checks

From `Frontend`:

```powershell
npm run test:route-seo
npm run test:blog-seo
npm run build
node scripts/check-built-seo.mjs
```

Read-only baseline collection (writes local reports, does not change the website):

```powershell
node scripts/audit-live-seo.mjs
node scripts/crawl-sitemap-seo.mjs
```

These two scripts use the production public domain and a fixed audit folder; archive the dated folder before rerunning for a new baseline. The saved evidence records its actual collection timestamp. Do not interpret a new crawl as the original baseline.
