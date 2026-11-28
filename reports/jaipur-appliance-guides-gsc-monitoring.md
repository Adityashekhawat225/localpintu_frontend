# Google Search Console monitoring

Production deployment remains with the site owner. When the live technical audit passes, use the verified `sc-domain:localpintu.com` property.

1. Submit `https://localpintu.com/blog-sitemap.xml` in Sitemaps and confirm that Google reads it successfully.
2. In Search Console, inspect each of the 20 URLs in the keyword CSV. Use the live test to assess crawl access, then record indexed status and Google's canonical separately. Check representative URLs in Rich Results Test.
3. With an authorized OAuth token available through `LOCALPINTU_GSC_ACCESS_TOKEN`, run `node scripts/audit-jaipur-local-blogs.mjs --appliance-guides --live` from `Frontend`. The audit records URL Inspection plus query clicks, impressions, CTR and average position for its stated date range.
4. Review weekly in Performance and Page indexing. Export the full page and query data for overlap analysis across the 20 URLs and their existing counterpart pages. Review crawl requests, response codes and host availability in Settings → Crawl stats.
5. Compare reporting windows after Google has data. Investigate sustained impression growth without clicks, query overlap and canonical divergences. Record the reason and date for each change.

The weekly GitHub Actions workflow is present in source. Automation runs once it is on the default branch with Actions enabled. Search Console property access, sitemap acceptance, indexing, crawl stats and field metrics require site data. Indexing and ranking are unverified.

For an exported table with `Page, Query, Clicks, Impressions, Position` in the same row, run `python scripts/analyze-jaipur-search-queries.py path/to/export.csv` from `Frontend`. The output covers only the 20 guide URLs and lists other LocalPintu pages that received impressions for the same queries. Review overlaps for shared intent before drawing a cannibalization conclusion. Empty query lists mean the supplied export contained no rows for that guide.

[URL Inspection help](https://support.google.com/webmasters/answer/9012289/) · [Search Console API](https://developers.google.com/webmaster-tools/v1/api_reference_index) · [Page indexing report](https://support.google.com/webmasters/answer/7440203)
