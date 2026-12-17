# LocalPintu | 17 December 2026 | Nine Jaipur articles

Scope is limited to the six repair guides, one AC shifting guide and two driver guides. Existing pages were read as comparison material. Public release and indexing are owner-managed.

PASS **61** ? BLOCKED **17** ? PARTIAL **20** ? NOT APPLICABLE **4** ? PENDING **8**

PASS indicates a checked local implementation or a completed research deliverable. PARTIAL identifies limited verification. PENDING covers outstanding execution. BLOCKED needs external evidence or access. NOT APPLICABLE indicates absent media, authorship or scope. A local pass does not establish publication.

## Release findings

The production build succeeded. All nine articles passed the 360px no-JavaScript check, including responsive covers, heading targets, schema, service CTAs and 27 WebPs. Each has three visible questions. FAQPage was excluded for these nine following [Google Search documentation updates](https://developers.google.com/search/updates). No Person or VideoObject was added.

Live requests returned HTTP 200 with the homepage canonical and no expected article heading. The [missing-page probe](https://localpintu.com/blogs/localpintu-missing-dec17-check/) also returned 200. Keep server fallback routing under review. Verify publication again before requesting indexing. No deployment was performed.

## Tested URLs and mobile results

Live status and canonical are from the public site. Lighthouse scores are local simulations with third-party HTTPS blocked. LCP and total blocking time are milliseconds. CLS is unitless. Rates counts are catalogue entries matched in the HTML.

URL | HTTP | Live canonical | Performance | Accessibility | LCP | CLS | TBT | Rates
---|---|---|---|---|---|---|---|---
[washing-machine-repair-in-jaipur-door-leak](https://localpintu.com/blogs/washing-machine-repair-in-jaipur-door-leak/) | 200 | https://localpintu.com | 76 | 100 | 1956 | 0 | 1150 | 2
[fridge-repair-in-jaipur-condensation](https://localpintu.com/blogs/fridge-repair-in-jaipur-condensation/) | 200 | https://localpintu.com | 93 | 100 | 1804 | 0 | 299 | 3
[ro-repair-in-jaipur-slow-refill](https://localpintu.com/blogs/ro-repair-in-jaipur-slow-refill/) | 200 | https://localpintu.com | 93 | 100 | 1968 | 0 | 303 | 1
[microwave-repair-in-jaipur-stops-mid-cycle](https://localpintu.com/blogs/microwave-repair-in-jaipur-stops-mid-cycle/) | 200 | https://localpintu.com | 98 | 100 | 1895 | 0 | 128 | 1
[geyser-repair-in-jaipur-hot-water-runs-out](https://localpintu.com/blogs/geyser-repair-in-jaipur-hot-water-runs-out/) | 200 | https://localpintu.com | 95 | 100 | 1861 | 0 | 231 | 1
[kitchen-chimney-repair-in-jaipur-rattle](https://localpintu.com/blogs/kitchen-chimney-repair-in-jaipur-rattle/) | 200 | https://localpintu.com | 94 | 100 | 2023 | 0 | 279 | 2
[ac-installation-and-uninstallation-in-jaipur](https://localpintu.com/blogs/ac-installation-and-uninstallation-in-jaipur/) | 200 | https://localpintu.com | 98 | 100 | 1811 | 0 | 142 | 2
[driver-service-near-me-jaipur-wedding](https://localpintu.com/blogs/driver-service-near-me-jaipur-wedding/) | 200 | https://localpintu.com | 86 | 100 | 1955 | 0 | 509 | 4
[driver-service-near-me-jaipur-airport](https://localpintu.com/blogs/driver-service-near-me-jaipur-airport/) | 200 | https://localpintu.com | 97 | 100 | 1963 | 0 | 165 | 4

## Evidence key

- G [Source articles](../../src/data/jaipurMovingGuides.js) and [plan selection](../../src/data/setupPlans.js)
- P [Offline article preview](preview.html)
- K [Keyword, FAQ, image, inbound links and similarity analysis](keyword-map.csv)
- C [Search sample](competitors.md) and [intent review](search-review.md)
- T [Nine-page verification](../../scripts/check-moving-guides.mjs) and [schema implementation](../../src/utils/blogSeo.js)
- B [Build, business and catalogue evidence](build-evidence.json) from [scoped checks](../../scripts/verify-dec17.mjs)
- L [Live results and failed checks](live-status.json)
- M [Lighthouse data](mobile-lab.json)
- R [External reference checks](reference-check.json)
- F [GSC fixture](../../scripts/test-setup-monitor.mjs) passed for nine sample records. No authenticated Search Console data was used.
- S [Unsent social copy](social-drafts.csv)
- O [Outreach and refresh plan](outreach.md)

## 110 checks

No. | Check | Status | Evidence or limitation
---|---|---|---
1 | Primary keywords | PASS | K Target query
2 | Secondary keywords | PASS | K Six related terms per article
3 | Long-tail keywords | PASS | K Titles and FAQ questions capture specific problems
4 | Semantic keywords | PASS | K Related terms tied to symptoms and service scope
5 | Search intent | PASS | C Nine editorial angles for service decisions
6 | Competitor keyword analysis | PASS | C Five public result snippets per guide
7 | Keyword difficulty and volume | BLOCKED | No verified regional keyword dataset
8 | Keyword gaps | PASS | C Each query group has a distinct question to address
9 | People Also Ask | PARTIAL | K Customer questions drafted. Google PAA source unverified
10 | Trending queries | BLOCKED | No current Jaipur trend series for these nine topics
11 | SEO titles | PASS | K and T Titles matched in build and differentiated by use case
12 | Meta descriptions | PASS | B Descriptions matched generated HTML
13 | Heading hierarchy | PASS | T One H1 and authored H2 and H3 sections in G
14 | URL slugs | PASS | B Nine dedicated lowercase descriptive paths
15 | Keyword placement | PASS | K and G Topics introduced in titles and opening answers
16 | Density analysis | PASS | K Exact counts per 100 words include heading text
17 | Intent alignment | PASS | C and G Distinct repair, shifting and driver decisions
18 | Content structure | PASS | G Opening answer, examples, scope, questions
19 | Contents navigation | PASS | T Mobile fragment targets checked
20 | Snippet preparation | PASS | G Direct opening answers. No search feature promised
21 | FAQ content | PASS | T Three visible questions each. No FAQPage for this set
22 | Readability review | PASS | K Mean sentence length and short sections in preview
23 | Content depth | PASS | G Specific observations, examples and quote questions
24 | CTA placement | PASS | T Booking event and correct category destinations
25 | Trust and expertise | PARTIAL | G Editorial disclosure and sources. No expert review supplied
26 | Helpful guidance | PASS | G Examples separate visit fees from repair decisions
27 | Originality | PARTIAL | K Five-word similarity against 117 internal posts only
28 | AI content review | PARTIAL | G Reviewed copy and covers. No independent technical review
29 | Expert author profile | BLOCKED | No confirmed expert credentials
30 | Technician experience | BLOCKED | No attributable field notes
31 | Original illustrations and examples | PASS | P Nine generated covers and illustrative local scenarios
32 | Research and statistics | PARTIAL | R Eight reference URLs plus B catalogue. No unsupported market figures
33 | Freshness | PASS | G Date and B current catalogue comparison
34 | Content gaps | PASS | C and G Distinct symptom and journey guides
35 | Competitor content review | PASS | C Snippet-level thematic comparison only
36 | Canonical | PASS | B One matching self URL per built article
37 | Robots.txt | PASS | B No matching disallow for article paths
38 | XML sitemap | PASS | B Exactly one entry in both local maps
39 | Indexability | PARTIAL | T and B No local noindex. L Published article missing
40 | Crawlability | PARTIAL | T and K Static HTML and inbound paths. Live fallback remains
41 | Mobile layout | PASS | T 360px no-JS checks plus M mobile simulation
42 | Core Web Vitals | BLOCKED | M Lab only. No real user LCP, CLS or INP series
43 | Page speed | PARTIAL | M Local simulation blocks external HTTPS. Repeat after release
44 | Broken links | PARTIAL | B Local paths and R external article sources checked. Live articles unavailable
45 | Redirects and missing pages | PARTIAL | B Missing URL returned 200. Server routing outside this scope
46 | Duplicate URLs and titles | PASS | B Sitemap uniqueness and distinct guide paths
47 | HTTP status | PARTIAL | L All nine checked. HTTP 200 serves the wrong document
48 | JavaScript SEO | PASS | T Content and navigation available without JS. M Browser execution
49 | Image delivery | PASS | T Three WebP sizes each. Cover eager for LCP
50 | Google URL inspection | BLOCKED | No verified live GSC response
51 | Article schema | PASS | T BlogPosting is the applicable Article subtype
52 | BlogPosting | PASS | T Headline, canonical URL and publisher type checked locally
53 | BreadcrumbList | PASS | T Last item matches article URL
54 | Organization | PASS | T Editorial team attribution and business entity
55 | LocalBusiness | PASS | B Public settings match name, address, contact. T Schema present
56 | Person | NOT APPLICABLE | No verified individual author
57 | VideoObject | NOT APPLICABLE | No video on these pages
58 | Schema validation | PARTIAL | T Parsed JSON-LD and checked visible fields. No live Google validation
59 | Contextual links | PASS | B Anchors in article text in P
60 | Related guides | PASS | T and B Per-article links
61 | Service destinations | PASS | B Appliance or driver booking path
62 | Category destinations | PASS | T Category query checked. Driver uses dedicated catalogue
63 | Anchor text | PASS | G Named services and descriptive related titles
64 | Orphan detection | PASS | K Unique inbound page counts above zero
65 | Topic clusters | PASS | C and B Related service and guide paths
66 | Pillar strategy | PASS | B Existing service hubs and broader guides connect the nine pages
67 | Image filenames | PASS | T Slug plus width
68 | Image alt text | PASS | K Descriptive text matched in T
69 | WebP conversion | PASS | T 27 files inspected with Sharp
70 | Image compression | PASS | K File sizes at 480 and 1200 px
71 | Responsive media | PASS | T Width, source set and loaded image at mobile size
72 | Image sitemap | PASS | T Matching 1200px image entries
73 | Featured images | PASS | P Nine original AI illustrations. No claim of field photography
74 | Video SEO | NOT APPLICABLE | No original footage
75 | Jaipur terms | PASS | K Jaipur in each title
76 | Location content | PASS | G Contextual examples without blanket area promises
77 | Local business information | PASS | B Public settings checked
78 | Google Business Profile | BLOCKED | No authorized profile records
79 | NAP consistency | PARTIAL | B Website settings match. External directories unverified
80 | Local citations | PENDING | O Prospect checks prepared, no submitted listing
81 | Genuine reviews | BLOCKED | No consented customer evidence
82 | Local backlinks | PENDING | O Opportunities only
83 | Service areas | PARTIAL | G Pincode checks requested. No independent locality verification
84 | Local intent | PASS | C Service and travel requirements tied to Jaipur
85 | Quality backlinks | PENDING | O No externally verified placements
86 | Guest posts | PENDING | O Proposed pitches only
87 | Relevant mentions | PENDING | O No published mentions confirmed
88 | Local news | PENDING | O Pitch idea prepared
89 | Industry authority links | PENDING | O Editorial outreach still needed
90 | Competitor backlink analysis | BLOCKED | O No verified referring-domain export
91 | Brand authority | PARTIAL | B Business identity verified. External reputation unmeasured
92 | Social distribution | PENDING | S Drafts ready. Nothing shared
93 | Search Console URL inspection | BLOCKED | F Fixture only. User handles indexing
94 | Indexing status | BLOCKED | F No verified indexing data
95 | Performance analysis | BLOCKED | No live page-level search history
96 | CTR monitoring | BLOCKED | F Comparison code tested without authenticated metrics
97 | Impression monitoring | BLOCKED | F No actual impressions available
98 | Position tracking | BLOCKED | F No actual query positions
99 | Coverage errors | PARTIAL | L Current fallback identified. No Search Console coverage export
100 | Crawl statistics | BLOCKED | No authorized crawl report or server log
101 | SERP competition | PASS | C 45 result observations including adjacent alternatives
102 | Featured snippet targeting | PASS | G Direct symptom and booking answers
103 | Topical authority | PARTIAL | K Linked topic coverage. Authority improvement unmeasured
104 | Refresh strategy | PASS | O Review timing and rebuild triggers
105 | Cannibalization | PARTIAL | K Internal overlap scored. F Live shared queries unknown
106 | Intent matching | PASS | C Individual problem or journey assigned per page
107 | Pruning | NOT APPLICABLE | Only today's new articles are in scope
108 | Historical rankings | BLOCKED | No URL-specific history
109 | Conversion optimization | PARTIAL | T CTA destinations verified. No live conversion outcomes
110 | Continuous audit | PARTIAL | T B F Repeatable local tests, live scheduled execution unverified
