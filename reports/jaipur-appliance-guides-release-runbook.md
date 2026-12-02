# Release and rollback for the 20 Jaipur appliance guides

Scope is the 20 slugs in [the keyword mapping](jaipur-appliance-guides-keyword-research.csv). The staged Nginx block is in `deploy/localpintu.com.nginx.conf`, under the comment for 28 November Jaipur appliance guides. Keep this release local until production deployment is approved.

## Approved release

1. On the production host, identify the effective HTTPS server block, document root and existing redirect rules with `sudo nginx -T`. Keep the output on the host. Check for a server-level rewrite, CDN redirect, or an earlier matching regex location that could take precedence over the staged block. Take timestamped backups of the active config and the 20 article HTML files. Back up the target image variants and sitemap files if those will be replaced.
2. Stage the 20 local `dist/blogs/<slug>/index.html` files and verify the 480, 800 and 1200 px WebP covers are available. Compare the published sitemap entries with the staged canonical list. The 20 no-slash entries already exist in both live sitemaps. Preserve unrelated URLs and assets. Publish replacements only when they are needed and upload any new assets before their HTML. Retain prior assets during the rollout.
3. Add the scoped location to the existing HTTPS server block before any regex location that could capture these articles. Use the existing document root and TLS configuration. Both URL forms should serve the same file and declare the historical no-slash canonical. This also keeps cached legacy no-slash-to-slash redirects safe for users until those caches expire. [Nginx location and try_files documentation](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files)
4. Run `sudo nginx -t` on the complete candidate config. Reload via the host's normal Nginx procedure only on success. Smoke-test one article, then run the checks below. Preserve the previous release and configuration until the rollout is accepted.

From `Frontend`, run the read-only public check without a Search Console token:

```powershell
node scripts/audit-jaipur-local-blogs.mjs --appliance-guides --live --slash-forms --lightweight
```

Require 20 passing articles, direct HTTP 200 for both URL forms, the same no-slash canonical in both, and matching entries in both sitemaps. A slash form that points to another page, returns 404 or 5xx, or redirects in either direction fails this rollout. Verify the responsive cover, FAQ toggles, journal links and booking destinations on a representative phone. Compare a non-target blog and the journal with the pre-release baseline.

## Rollback

If the syntax check fails, keep the active configuration and fix the staged copy. If any target fails after reload, restore the previous active server block and the backed-up 20 HTML files. Restore image variants or sitemap files only if this release replaced them. Run `sudo nginx -t`, then reload after it passes. Check all 40 URL forms against their recorded pre-release baseline. The prior release returned one 301 and then a 200 from each no-slash URL. Preserve evidence from the failed release.

## Search Console after approved deployment

After the public audit passes, run the same command with authorized `LOCALPINTU_GSC_ACCESS_TOKEN` and `LOCALPINTU_GSC_PROPERTY=sc-domain:localpintu.com` in the process environment. Use read-only OAuth access through a secure handoff. For every article, record the inspection verdict, coverage state, user-declared and Google-selected canonicals, last crawl time and fetch status. Compare Google-selected canonical to the no-slash URL. Google may still report its last indexed version immediately after deployment. Record missing or stale fields as pending. Ranking changes require actual Search Analytics data covering comparable time windows. [Google URL Inspection API](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect)
