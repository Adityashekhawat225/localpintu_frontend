# Jaipur appliance guides

The 20 requested English titles are included as new LocalPintu Journal entries. Each article addresses a specific repair symptom, maintenance task, installation decision or booking question. The first five are entry points for their appliance topics. The remaining articles cover narrower follow-up decisions and link to a related article in the new batch, an existing appliance guide and the Jaipur appliance repair guide.

## Search and content review

The public blog inventory returned 81 entries before this release. The 20 new titles and slugs had zero exact collisions. Existing broad appliance pages do overlap with several requested titles. The new search titles, slugs, examples and FAQs focus on distinctions such as a stopped turntable versus a keypad problem, a leaking fridge gasket versus uneven cooling, and chimney noise versus filter cleaning, duct installation and quote comparison. Query-level monitoring is needed to measure overlap after indexing.

- Local provider pages were sampled for doorstep booking, visit fees, service exclusions and the distinction between cleaning and repair. LocalPintu guides add symptom-recording instructions, written quote questions and examples for a Jaipur home. [Urban Company Jaipur chimney services](https://www.urbancompany.com/jaipur-chimney-and-hob-repair), [Jaipur Home Appliance Care FAQ](https://jhaservices.in/faq/)
- Manufacturer and public-agency citations appear where relevant. The LG, IFB and Kent guides link to their specific manufacturer resources. The byline uses the existing LocalPintu Editorial Team profile. Named expert review, genuine reviews and documented technician visits need verified evidence.
- The requested appliance brand names identify the buyer's equipment. The guides tell readers to confirm brand warranty terms before independent repair. The images are generated editorial illustrations of technicians in the LocalPintu uniform style.

## Featured covers

The public journal references the same washing-machine cover as the workspace copy. The downloaded live image had an identical SHA-256 hash. It shows a deep navy utility shirt and trousers with thin orange piping. [LocalPintu Journal](https://localpintu.com/blogs)

The built-in image generation tool was used for each cover. The prompt called for a photorealistic landscape scene with a visible Indian technician in a Jaipur home, deep navy long-sleeve utility workwear, thin orange piping, black work gloves, natural daylight, and no lettering or watermarks. The technician's task varied by article. The complete scene list is recorded in [the cover descriptions](../src/data/jaipurApplianceCovers.json). Source WebPs are in `public/media/blogs/jaipur-guide-*.webp` and the build creates 480, 800 and 1200 px derivatives.

## Release and external checks

The guides are maintained in the frontend because the configured database did not match the public API samples. The journal, individual static pages and sitemaps include them through the normal frontend build. Existing API blog records were preserved. The production site uses the existing Nginx document root described in the [deployment notes](../deploy/README_PRIORITY_BLOG_RELEASE.md). Production release and live HTTP/redirect verification require access to that host.

The production build generated 101 blog snapshots. Its main sitemap retained all 89 URLs from the current live sitemap and added the 20 new guide URLs. Local technical checks passed for all 20 guides, including canonicals, visible FAQs, structured data, HTML links and sitemap entries. Chrome mobile checks passed for all 20 at 390 × 844 with JavaScript disabled and with the API unavailable. Local lab LCP ranged from 224 to 1,528 ms.

The existing audit supports this batch through `node scripts/audit-jaipur-local-blogs.mjs --appliance-guides --live`. The dedicated weekly workflow runs after the frontend changes are published to the repository's default branch and Actions is enabled. The audit can also query URL Inspection and page-level Search Console queries with an authorized token. Indexing, CTR, impressions, ranking, field Core Web Vitals, coverage and crawl statistics depend on production and Google data. [Google Article structured data and deployment verification](https://developers.google.com/search/docs/appearance/structured-data/article)

## Follow-up audit · 28 November 2026

The rebuilt release passed the technical and mobile checks for all 20 guides. Each guide now opens with a short answer for its specific symptom or booking decision and has a distinct meta description. The published sources checked out at HTTP 200 across all nine unique outbound URLs. The copy runs from 303 to 328 words per article. Exact primary-phrase usage was zero or one in the article copy, with the requested phrase in each H1. The highest within-batch five-word overlap was 23.4%, including recurring booking and reference wording. This is a batch comparison. Production query overlap needs Search Console data.

The live audit returned HTTP 200 on all 20 paths. None delivered the expected canonical and article HTML, and none appeared in the live journal or sitemaps. This prevents production verification even though the release build is ready. Deploying the rebuilt frontend to the existing production host requires authorized access.

Public competitors covered booking fees, parts, warranty and common symptoms. Dedicated pages already address microwave turntables, keypad failures, chimney servicing and washer error codes. These findings support narrower symptom and quote targets, including the distinction between a cleaning visit and a diagnosis. They provide qualitative competition evidence. Jaipur search volume, measured organic difficulty, Google People Also Ask and local trend history remain unverified. [Urban Company Jaipur](https://www.urbancompany.com/jaipur), [Urban Repairs Jaipur services](https://www.urban-repairs.com/service.html), [Apex Appliance Care](https://www.apexappliancecare.com/services), [Google Trends India](https://trends.google.com/trending?geo=IN)

The [distribution drafts and citation review](jaipur-appliance-guides-distribution.md) cover three editorial prospects, six social posts, a competitor citation spot check and a directory hours discrepancy. Actual placements and citations need publisher or account access. The articles use the LocalPintu Editorial Team byline. Person and VideoObject markup depend on a named contributor and an actual video.

After the live audit passes, use Search Console page and query data to check competing URLs for the same intent. Refresh descriptions where impressions develop and CTR is persistently weak. Recheck the guide when service scope, manufacturer documentation or a cited link changes. Consider consolidation only after there is enough comparable data for the new guides. Compare booking-click events with landing-page sessions once analytics data is available.

The [per-guide checklist](jaipur-appliance-guides-checklist.csv) contains 2,200 entries. Each guide has 45 checks verified locally, 16 implemented items, 25 items with partial evidence, 5 pending items, 18 with external dependencies and 1 failed production check.

## Pre-deployment handoff

The release audit additionally checked that each contents link resolves to exactly one anchor, each canonical appears once in both sitemaps, the linked booking category has a built page, referenced assets exist, all three cover variants contain WebP data and meet the 200 KB budget, breadcrumb positions match their URLs, and FAQ answers match the visible page. All 20 guides passed. The main release sitemap retains the 89 URLs in the production baseline and adds exactly the 20 new URLs.

The deployment archive contains the contents of `Frontend/dist`, including the complete 101-article journal. Use the existing host deployment procedure and keep older hashed assets during rollout. After the upload, run `node scripts/audit-jaipur-local-blogs.mjs --appliance-guides --live` from `Frontend`. A passing run requires the article HTML, its exact canonical and its sitemap entries. With authorized Search Console access, submit `https://localpintu.com/blog-sitemap.xml` and use the existing audit to capture inspection and search performance once Google has data. [Sitemap submission](https://developers.google.com/search/docs/appearance/crawling-indexing/sitemaps/build-sitemap), [URL Inspection API](https://developers.google.com/search/blog/2022/01/url-inspection-api)

Deployment and production data are needed for live HTTP and redirect confirmation, indexing, impressions, CTR, rankings, field Core Web Vitals and conversion outcomes. Google Business Profile edits, directory corrections, social publication and outreach require the relevant accounts. Verified technician profiles, customer reviews, work records and videos require source materials. Editorial pitches and social copy are prepared in the distribution report.
