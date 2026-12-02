# Jaipur appliance guides deployment verification

**2 December 2026 update.** All 20 article bodies and both sitemap sets are now visible in production. Each declared no-slash canonical redirects to the slash form, which still declares the no-slash canonical. The current verification failure is the URL mismatch. The historical 28 November observations below describe a prior release. See the [20-blog master audit](jaipur-appliance-guides-master-audit.md) for the latest evidence and staged route fix.

On 28 November 2026, the public audit requested all 20 canonical URLs. All returned HTTP 200 without redirects. **Zero of 20 passed production verification.** The responses lacked the expected article canonical and article HTML. The article URLs were missing from the public journal and sitemaps. HTTP 200 alone cannot verify publication. The current behavior is consistent with a fallback response from an older release. Server-side deployment state needs the host owner to confirm.

The local release prerenders 101 blog pages, including the 20 new guides. The checked-in Nginx configuration names `/var/www/localpintu/frontend/dist` as its document root and tries `$uri/index.html` before the fallback. The active server configuration and its actual files are unverified.

## Owner deployment and verification

1. Check the effective Nginx server block with `nginx -T` and confirm the active root. Back up that root using the established host procedure.
2. Upload the contents of the audited release to that root, keeping previous hashed assets during rollout. Verify the 20 new `blogs/<slug>/index.html` paths, responsive image files, both XML sitemaps and robots.txt.
3. Run `nginx -t` before reloading if configuration changes are required. Check one production article before testing all 20.
4. Run `node scripts/audit-jaipur-local-blogs.mjs --appliance-guides --live` from the frontend. Require 20 passing guides. Fetch the www and HTTP variants of representative URLs to verify their canonical redirect. Confirm an invented blog slug returns 404 after the rollout.
5. Proceed to [Search Console verification](jaipur-appliance-guides-gsc-monitoring.md) after the public audit passes.

Deployment remains with the site owner.
