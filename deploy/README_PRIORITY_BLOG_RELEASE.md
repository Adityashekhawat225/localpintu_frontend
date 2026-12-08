# Priority blog SEO release

Built 18 November 2026. Scope: 19 existing target articles plus the existing RO Installation article. No blog was created.

## Static files

The ZIP's `dist/` contains the production build, existing blog snapshots, the updated sitemap files, responsive images and site assets. Back up the current document root first. Upload the *contents* of `dist/` into the existing `localpintu.com` document root; do not make `dist/` itself the document root. Upload assets first and HTML/sitemaps after. Keep older hashed assets during rollout.

## Nginx redirects

`localpintu.com.nginx.conf` contains the legacy redirects and static routing rules. Merge the redirects, journal location and `error_page 404 =404 /404.html;` into the existing TLS server block for `localpintu.com`. Retain the production document root, TLS and registered booking routes. Include `dist/404.html` in the release. Replace an older journal location that matches the same URLs so there is one rule for those routes. Run `nginx -t` before reloading Nginx.

## Post-deploy checks

- Confirm all 19 target blog URLs return HTTP 200 and show their own title, one H1, canonical, index directive and JSON-LD.
- Confirm old slugs redirect with HTTP 301 to their corresponding current slug.
- Confirm `/blog` redirects to `/blogs` and an unknown article returns HTTP 404 with the not-found page.
- Confirm `/sitemap.xml`, `/blog-sitemap.xml` and `/robots.txt` are current, and the removed microwave-sparking URL is absent from sitemap.
- Run `npm run seo:monitor:priority-blogs` from the frontend repository.
- Use verified Google Search Console access for URL inspection and indexing requests; verify live analytics events and field CWV after deployment.

This release cannot guarantee a #1 Google ranking. Manufacturer references are outbound citations, not acquired backlinks.
