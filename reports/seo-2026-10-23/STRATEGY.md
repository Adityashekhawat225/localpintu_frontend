# LocalPintu: evidence-led SEO recovery and growth plan

Audit: 23 October 2026. Scope: existing public customer website and available source, read-only public API/HTTP inspection, competitor samples. Local implementation only; nothing deployed or published to the production CMS. Existing routes, selectors, checkout, prices, authentication, admin/vendor/technician features and analytics integrations are preserved.

Evidence files: [live HTTP/API snapshot](live-evidence.json), [all 138 submitted URLs: raw crawl](sitemap-crawl.json), [keyword map](keyword-map.csv), [service briefs](service-briefs.md), [all-article review register](blog-review.csv), [12-month calendar](content-calendar.csv), [validation](VALIDATION.md).

Evidence labels: **Confirmed** = observed in current code or this live snapshot; **hypothesis** = needs traffic/rendering evidence; **proposed** = future work, not implemented. API availability is not proof of actual technician coverage. A successful build is not proof of Google indexing. This is not an authenticated GSC, GA4, GBP or backlink audit.

## A. EXECUTIVE SEO DIAGNOSIS

1. **Confirmed: sitemap/router mismatch.** Live sitemap contains 138 URLs; 77 nested `/applications/...` entries are handled by `LegacyServiceFlowRedirect` in `src/App.jsx`, which sends them to an existing hub with `?category=`. Independent service/plan intent is therefore not represented by independent pages in the current router. Sitemap generation now submits 61 current public destinations locally. No URL or redirect was changed. Historical ranking impact is unknown.
2. **Confirmed: commercial initial HTML is weak.** Homepage, about, contact and both tested service hubs return the same 8,583-character shell, zero H1s and an empty React root. The full raw sitemap crawl found 83 empty-root responses with homepage canonicals; the 55 blog/listing responses had content snapshots and HTTP slash redirects. Google may render the shells, but API/JavaScript dependencies add failure points. Blogs already have full snapshots; do not replace that working system.
3. **Confirmed: wrong initial canonicals.** Sample service/about/contact HTML initially declares the homepage canonical. Locally fixed for known public routes with build-time head generation and shared React metadata; body rendering remains a separate issue.
4. **Confirmed: query robots rules conflict in source.** Existing code declares general/bot-specific indexing plus another robots tag for every query string. Campaign clicks could become noindex. One shared policy now retains indexability for attribution-only parameters and consistently keeps current selector/search variants noindex. Private/unknown routes retain the most restrictive policy. Metadata-only slash normalization also keeps `/about/` and `/blogs/` from being misclassified; browser URLs are untouched.
5. **Confirmed: missing article bodies.** 18 of 54 active articles have no `content` body in the public detail API. Excerpts may still display; this is not a claim that the entire page is blank. Update these URLs with useful original material; no deletion, noindex or redirect has been applied.
6. **Confirmed: soft-404 risk.** A deliberately nonexistent URL returns HTTP 200 and the homepage shell. React has a not-found screen, but HTTP semantics remain wrong. Unknown `/applications/:serviceSlug` also qualifies as a dynamic SEO route before entity validation. Actual GSC soft-404 classification is unknown.
7. **Confirmed: sitemap builds previously hid failure.** Non-200 API results became empty objects and exceptions produced a five-URL sitemap. The generator now validates response arrays, bounds fetch time, escapes XML and fails the build before writing when retrieval fails.
8. **Confirmed: commercial navigation depends on buttons.** Category, child and plan selection in `serviceFlow.jsx` uses interaction, while blog links generally point into selector parameters. This supports booking but limits independent crawlable service-intent coverage. Add contextual links to existing substantive articles; keep selectors working exactly as they do today.
9. **Confirmed: measurement exists, completeness unverified.** GTM, Google Ads, optional GA4 page views and `booking_success` are present. GTM may supply further events invisible in the repository. Container export/Preview and GA4 DebugView are needed before declaring events absent or adding duplicate tracking.
10. **Confirmed limitations on expansion.** Only `appliance-repair` and `home-repair` are active top-level services in the sampled catalogue; 12 active child categories exist. Separate cleaning/pest-control/etc. top-level records are inactive. Do not advertise those services or nationwide fulfilment based solely on aspirational keywords. GBP, real reviews, completed jobs, backlink strength and field CWV remain unverified.

## B. CURRENT SEO SCORE

These are provisional **implementation-readiness scores**, not Google scores, ranking predictions or measured domain authority. Each is five equally weighted checks scored 0 (observed missing), 10 (partial) or 20 (demonstrated). Unknown areas are N/A rather than invented numbers. Scores describe the live baseline, before deployment of this patch.

| Area | Score /100 | Basis and limits |
|---|---:|---|
| Technical SEO | 40 | HTTP/index semantics 0; canonical reliability 10; sitemap relevance 10; public renderability 10; crawl controls 10. |
| On-page SEO | 60 | Route titles 10; descriptions 10; headings in initial HTML 10; topical body coverage 10; blog metadata 20. No exhaustive rendered crawl. |
| Content | 40 | Original body coverage 10; topic coverage 10; intent separation 10; verified expertise 0; conversion context 10. Word count alone is not a quality metric. |
| Local SEO | N/A | Jaipur/NAP source references exist; GBP ownership, categories, reviews and local visibility not available. |
| Authority | N/A | No backlink index, referring-domain history or independently verified reputation data. |
| Internal linking | 50 | Hub discovery 10; blog listing 20; related guides 10; service links 10; measured crawl depth/orphans 0 evidence credit. This does not establish that orphan pages exist. |
| Schema | 60 | Entity graph 10; articles 20; breadcrumbs 10; visible facts alignment 10; eligibility/validation 10. SearchAction support and business claims need review. |
| Performance | N/A | Historical local Lighthouse figures exist but do not measure current live LCP/INP/CLS. |
| CRO | 50 | Selector/plan presentation 20; booking completion evidence 0; pricing scope 10; trust substantiation 10; funnel measurement validation 10. |
| AI Search readiness | 40 | Accessible initial facts 10; entity consistency 10; original helpful content 10; verified experience 0; contextual references 10. No AI visibility metric obtained. |

Do not average N/A into a site-wide SEO number. Re-score after GSC rendered tests, GBP evidence and a completed funnel check.

## C. SEO RECOVERY PLAN

**We cannot yet explain why traffic changed or even quantify the change.** No click/impression history was provided. The technical findings above are plausible contributors, not proof of a decline, penalty or algorithm-update impact.

| Hypothesis | Supporting observation | Evidence that would confirm or reject it |
|---|---|---|
| Old service-intent rankings weakened after routing changed | 77 submitted nested routes now redirect client-side | Deployment dates plus lost page/query rows; compare old nested URLs and hub gains; Google-selected canonicals |
| Rendering/canonical consolidation limits hubs | Empty initial root and homepage canonical | URL Inspection rendered HTML/screenshot, resource errors, chosen canonical and crawl logs |
| Low-utility/locality overlap reduces relevance | 18 missing bodies and multiple microwave/refrigerator locality articles | Query-by-page overlap, body review, impressions and backlinks, not just similar names |
| Seasonal AC demand or device mix changed | Business has seasonal appliance categories | Same weeks last year, India/mobile segments, stable positions with lower impressions |
| Measurement changed rather than search demand | Multiple existing measurement entry points | GSC clicks versus GA4 sessions; tag release/change history and consent effects |
| Competition displaced pages | Competitor service pages found in current research | Historical SERP exports for the same query, Jaipur location and device. Current discovery alone cannot identify who replaced LocalPintu. |

Data request — exports only; do not send credentials:

| Missing data | Where to obtain | Why required |
|---|---|---|
| Last 16 months GSC daily clicks/impressions/CTR/position | Domain property → Performance → Search results → Date → export chart and Queries/Pages/Countries/Devices/Search appearance. Use API or BigQuery if available for full page×query rows; UI exports can be truncated. | Establish peak, pre-decline and current periods; lost intent and page cohorts. Anonymized queries mean query totals may not equal chart totals. |
| Indexing, sitemaps, manual actions, security, CWV | GSC corresponding reports; URL Inspection for home, both hubs, 5 old nested URLs, 5 blogs and a missing URL | Separate exclusion reasons, rendering problems and actual penalties from assumptions. |
| Organic booking funnel and completed-job outcomes | GA4 Explore: Organic Search sessions, landing page, device, city, events; aggregate CRM exports by date/service/landing attribution, without PII | Distinguish qualified traffic from visits; calculate completed services and margin. |
| GTM container and consent/tag history | GTM Admin export, Versions, Preview screenshots; GA4 DebugView events | Detect missing or doubled events without replacing analytics. |
| GBP and service coverage | GBP owner view: Performance, Edit profile, services, reviews; operations export of supported pincodes, staffing and actual SLAs | Verify NAP, categories, reviews and expansion eligibility. |
| Backlinks, keyword history and competing pages | Ahrefs/Semrush: organic pages/keywords/history, new/lost backlinks, referring domains, link intersect; GSC Links supplementary | Establish equity and authority gaps. DA/DR are vendor metrics, not Google ranking scores. |
| Server/CDN configuration and logs | Sanitized active vhost/CDN routing and 30–90 days aggregate access/error logs | Confirm whether repository deployment examples are actually active; see bot status/latency/resource failures. |

Use the latest complete 28 days, excluding reporting lag, against the preceding 28 days and the same seasonal window last year. Define the peak as the best sustained 28-day period and pre-decline as the 28 days before the verified change point, not a single exceptional day. Keep search type/property/filter consistent. Calculate click delta by landing page and page×query; separate brand/nonbrand and each service. Decompose clicks into impressions × CTR; compare position distributions within cohorts because aggregate average position can change with query mix. Label lost queries only when data coverage is sufficient. Record country, device and appearance changes. Overlay deployments only after establishing timing.

## D. TOP 20 PRIORITIES

Scoring: SEO impact (1–5) × business impact (1–5) × confidence (0–1) × **ease (1/effort)**. Effort is relative person-days, not a fixed quote. Using raw effort as a multiplier would incorrectly reward difficult work. Priority/urgency can override score for production risk. Expected value is directional, not a promised traffic percentage. Rows 1–10 are the first action queue.

| # | Priority | Action | SEO/business/confidence/effort → score | Expected value; owner; acceptance |
|---:|---|---|---|---|
| 1 | P0 | Align sitemap with actual canonical destinations | 5/5/1/1 → 25 | Cleaner discovery; dev; no selector redirects submitted. Implemented locally. |
| 2 | P0 | Fix initial public route head metadata | 5/5/1/2 → 12.5 | Correct relevance/canonical hints; dev; raw HTML matches rendered head. Implemented locally for known routes. |
| 3 | P0 | Unify query robots policy | 4/4/1/1 → 16 | Avoid attribution-only noindex; dev; campaign/private/category fixtures pass. Implemented locally. |
| 4 | P0 | Collect decline and conversion baseline | 5/5/1/2 → 12.5 | Prevent misdirected recovery; SEO/analytics; comparison workbook with actual lost rows. |
| 5 | P1 | Make sitemap build fail on invalid API data | 4/4/1/1 → 16 | Prevent incomplete releases; dev; failed fetch leaves old file. Implemented locally. |
| 6 | P1 | Add same-content initial rendering for hubs | 5/5/.9/5 → 4.5 | Make service intent accessible; dev; raw/rendered content parity plus selector/cart smoke tests. |
| 7 | P1 | Add real HTTP 404 for verified unknown routes | 4/3/.9/3 → 3.6 | Reduce soft-404 ambiguity; dev/ops; missing URL 404, all legitimate dynamic routes still work. |
| 8 | P1 | Populate 18 empty article bodies | 5/4/1/6 → 3.3 | Improve landing usefulness; editor/technician; original scope, evidence and booking links per URL. |
| 9 | P1 | Validate organic funnel in existing GTM/GA4 | 4/5/.8/3 → 5.3 | Attribute real bookings; analyst; once-only successful event and CRM reconciliation. |
| 10 | P1 | Audit GBP, support promises and availability | 4/5/.6/3 → 4 | Qualified local leads; operations/local SEO; verified profile and coverage register. |
| 11 | P1 | Assign one primary existing page per service intent | 4/5/.8/3 → 5.3 | Reduce competing targets; SEO; query/page map and existing URL preservation. |
| 12 | P1 | Add contextual commercial/guide links | 4/4/.9/2 → 7.2 | Discovery and assisted bookings; editor; crawlable anchors and zero broken links. |
| 13 | P1 | Fix slash redirects in snapshot serving | 3/3/1/1 → 9 | Align served URL and canonical; ops; nginx example adjusted locally, verify active host. |
| 14 | P2 | Validate schema against actual visible facts | 3/3/.9/2 → 4.1 | Consistent entity signals; SEO/dev; validator plus fact checklist. |
| 15 | P2 | Measure field CWV and component costs | 4/4/.7/3 → 3.7 | Better mobile booking experience; perf dev; CrUX/RUM cohorts and repeated lab trace. |
| 16 | P2 | Run page-specific CTR experiments | 3/4/.5/2 → 3 | More qualified clicks; SEO; impression-qualified stable-position cohorts. |
| 17 | P2 | Review locality article differentiation | 4/4/.7/3 → 3.7 | Better local usefulness; editor; unique operational facts, no automatic merges. |
| 18 | P2 | Earn relevant Jaipur mentions and citations | 4/4/.5/5 → 1.6 | Authority/referral leads; partnerships; earned links and qualified referrals. |
| 19 | P3 | Pilot one additional city after operational gates | 4/5/.3/8 → .8 | Controlled expansion; ops/SEO; real coverage, conversion and support readiness. |
| 20 | P3 | Brand/problem programmatic pilot after intent evidence | 3/4/.3/5 → .7 | Long-tail demand; SEO/editor; no duplicate/unsupported entities; manual pilot review. |

## E. INFORMATION ARCHITECTURE

Keep every existing URL. No new national/city/locality URL factory is included in this patch.

```text
/  (Jaipur home-services entry)
├─ /applications/appliance-repair  (canonical booking hub)
│  └─ existing ?category=... selectors → child selection → plan → existing cart
├─ /applications/home-repair       (canonical booking hub)
│  └─ existing ?category=... selectors → existing booking journey
├─ /blogs → existing service-intent articles and problem/maintenance guides
│  └─ each guide → relevant existing selector + hub + related guides
└─ /about, /contact, /faqs, existing policy pages
```

Nested `/applications/<service>/<category>/<child>/<plan>` URLs remain operational compatibility routes, not newly renamed pages. `/applications` currently sends visitors to `/#home-services`; do not pretend it is an independent catalogue landing page. A service/city/locality hierarchy should initially be implemented as meaningful sections, content relationships and filters on existing URLs. If dedicated landing pages are later desired, that is a separate approved architecture project; first preserve historical equity using GSC and backlink data. Do not change routes in this task.

## F. KEYWORD MAP

See [keyword-map.csv](keyword-map.csv) for keyword, intent, existing target URL, type, priority, city, service and validation status. This is a research universe, not measured volume/difficulty. Existing service articles act as interim search-intent destinations while current canonical booking hubs remain broad. Recheck ownership using GSC before optimizing multiple pages for the same phrase.

Cluster commercial repair/service/installation/maintenance/cleaning/replacement/inspection/technician phrases by actual supported plan. Map problem searches to existing helpful guides. Treat “near me” as local intent; do not repeat it in every heading. Same-day/emergency terms require verified dispatch capability. LG, Samsung, Whirlpool, IFB, Bosch, Panasonic, Voltas, Daikin, Hitachi, Haier, Godrej and Blue Star are research candidates only: require supported models and avoid implying manufacturer authorization. Dishwasher, TV, cooler and cleaning clusters remain research/capability-gated where standalone plans or suitable existing content are not verified.

## G. SERVICE SEO PLAN

[service-briefs.md](service-briefs.md) supplies exact titles, descriptions, H1s, H2s, FAQs, secondary terms, existing booking destinations and schema for ten priority service intents. Geyser and RO are immediate seasonal/evergreen editorial candidates; AC preparation precedes summer. This is planning judgment, not measured demand. Ranking and margin data may change order.

Reusable existing-page content template: concise H1 and problem/service introduction → supported work and exclusions → common symptoms → what the selected plan includes → supported models/brands only after verification → visit charge versus repair/parts/taxes → how the existing booking flow works → real technician experience → documented warranty/support → confirmed location availability → useful FAQs → permissioned genuine reviews → 2–3 related guides and relevant service link → CTA into the existing category selector. Keep existing controls and content; add reviewed material rather than replace the app.

No fictional “certified,” “24/7,” “authorized,” “same day guaranteed,” completed-job totals or review stars. The article with `start-from-199` in its slug must keep that URL; verify any current ₹199 claim against the selected live plan and separate visit/repair charges. An old price in a slug is not a reason to migrate the URL.

## H. JAIPUR SEO PLAN

Use an operations-backed locality register. All listed localities start as **candidates, availability and demand unverified**: Vaishali Nagar, Mansarovar, Sodala, C-Scheme, Malviya Nagar, Jagatpura, Jhotwara, Vidyadhar Nagar, Tonk Road, Pratap Nagar, Sanganer, Raja Park, Durgapura, Civil Lines, Shyam Nagar, Nirman Nagar and Ajmer Road. Existing articles also mention Khatipura, Murlipura and Patrakar Colony; audit these rather than proliferating replacements.

First investigate Mansarovar, Vaishali Nagar, Malviya Nagar and the existing Sodala business reference because current content/entity signals already mention them; this is not a claim of highest demand. Score each locality: 30% fulfilment capacity, 25% observed qualified demand, 20% completed-job margin, 15% manageable competition, 10% distinct local facts. Unverified serviceability fails the gate regardless of score. Use real pincode coverage, appointment constraints, building access information and anonymized completed-job examples. Do not infer demand from locality fame or population alone.

GBP: verify ownership, eligibility and true public address versus service-area-business setup; reconcile name, phone, hours and actual coverage with `/contact` and schema. Choose primary/secondary categories from services genuinely delivered. Audit photos for genuine staff/work, review dates/topics and owner responses; request honest feedback consistently without incentives or screening. Establish review count/rating/velocity and map-grid baseline only from actual GBP data. Compare identical grid points and devices monthly; no competitor review totals are invented here.

## I. INDIA EXPANSION PLAN

Start with a Jaipur baseline and a repeatable city readiness record: city/state identity, supported pincodes, active plans, available staff, completed jobs, contact/support ownership, real photos and customer evidence, booking success, cancellations and margin. City choice follows fulfilment and economics, not a list of large cities.

A city content template needs a unique local introduction, genuinely available/popular services, operational coverage, existing booking instructions, verified local examples, access/timing constraints, real customer feedback, local FAQs, related guides and clear availability CTA. Schema may declare service area without inventing an office. Do not create LocalBusiness addresses for every city.

For a future pilot: one city and a small verified service set; wait for useful content, operational sign-off and measurement before indexing. Review for 6–8 weeks; expand only if qualified conversions, completed services and content quality hold. Pause expansion on unserviceable leads or content duplication. No new city URLs are generated now.

## J. TECHNICAL SEO PLAN

| Current problem → why it matters | Exact file/implementation | Validation |
|---|---|---|
| Redirect URLs in sitemap → contradictory discovery | `scripts/generate-sitemap.mjs` + `sitemap-core.mjs`: active hub/article entities only, fail on invalid retrieval, escape XML. Done locally. | 61 entries; no legacy nested selectors; failed build retains previous sitemap. |
| Homepage canonical in public shells → wrong initial hint | Shared `src/data/routeSeo.js`, `RouteSeo.jsx`, `scripts/generate-route-heads.mjs`, build hook. Done locally. | Each emitted URL has one canonical/title matching route; compare raw and rendered head after deployment. |
| Conflicting query robots → avoidable exclusion | `src/utils/routeSeoPolicy.js` used for robots/googlebot/bingbot. Done locally. | Tracking-only remains indexable; selector/filter noindex; private precedence retained. |
| Snapshot directories may add slash redirects | `deploy/localpintu.com.nginx.conf` tries `$uri/index.html` internally first; exact Vercel public-page rewrites precede SPA fallback. Done in templates only. | Both direct requests and client navigation retain existing URLs. Verify actual hosting configuration before release. |
| Commercial bodies depend on API/effects → rendering risk | Proposed: reuse real visible hub components with public catalogue data in SSG/SSR; serialize public fields only. Existing `scripts/prerender.mjs` is not wired into build and must not be enabled blindly; current hooks/client state require adaptation. | Content parity for all agents; API-failure release blocked; no user/cart data cached; hydration/selector/cart regression suite. |
| Unknown URL returns 200 → soft-404 risk | Proposed: server/edge route manifest for static pages and valid entity slugs; known private/compatibility routes retain SPA handling; genuine misses serve current 404 UI with HTTP 404. | Test all route families, arbitrary deep service URLs, missing blogs, assets and API separately. Never replace with a blanket homepage redirect. |
| Unknown service can receive indexable schema | Proposed entity-aware metadata after successful catalogue lookup; mark proven missing/inactive entity noindex; transient API errors must not be treated as permanent deletion. | Valid slug 200/index; missing slug noindex/404; outage 503 where server-rendered, not mass noindex. |
| robots disallow prevents seeing private noindex | Current private crawl restrictions retained. First inspect whether URLs are indexed. If removal is needed, use crawlable generic noindex/HTTP headers without exposing private data, then revisit crawl blocks. | Authentication remains real protection; GSC reports actual exclusion. Never block JS/CSS or all query strings globally. |
| Legacy audit script assumes flags | `scripts/audit-seo.mjs` constructs metadata/boolean expectations rather than inspecting live HTML. Use the new read-only `scripts/audit-live-seo.mjs` and build checks; do not cite old audit PASS as rendering proof. | Store actual status/head/HTML evidence; add rendered crawl when environment available. |

Sitemap strategy: retain `/sitemap.xml` and existing `/blog-sitemap.xml`; overlap is not itself an error. With only 61 current entries, a sitemap index is not urgent. When genuinely needed, keep existing endpoints and add a sitemap index referencing public service/blog/city sitemaps; never include filters, login/cart, redirect aliases or empty expansion pages. `lastmod` must reflect meaningful updates, not each build. Add image sitemap only if image discovery evidence shows a gap. No 410/delete opportunity can be established without traffic/backlink/history data.

Remaining crawl audit: run a rendered crawl from homepage, retain actual `<a href>` graph, calculate shortest-path depth, flag >3 clicks for priority destinations, compare GSC/sitemap/crawl sets to find true orphans, inspect parameter variants and internal redirects. Sitemap presence alone does not prove internal discoverability. No index-bloat count in Google can be inferred from the 138 submitted URLs.

## K. INTERNAL LINKING PLAN

| Source | Destination (existing URL) | Anchor and placement |
|---|---|---|
| Homepage service section and relevant FAQ | `/applications/appliance-repair`, `/applications/home-repair` | “Appliance repair options”, “Home repair services”; meaningful visible context |
| Appliance hub supporting content | `/blogs/best-ac-repair-and-service-in-jaipur`, `/blogs/best-washing-machine-repair-service-in-jaipur` | “Choosing AC repair or service”, “Washing machine repair in Jaipur” |
| AC commercial article | `/blogs/ac-not-cooling-safe-checks-jaipur`, `/blogs/ac-service-vs-repair-jaipur` | Descriptive symptom/booking guidance anchors |
| AC problem/maintenance guides | `/applications/appliance-repair?category=ac-repair-services` and relevant commercial article | “Compare AC service plans”; preserve query for correct booking selection |
| Refrigerator guide | `/blogs/fridge-cooling-repair-service`, existing refrigerator selector | “Refrigerator cooling diagnosis”; “See refrigerator service options” |
| Home-repair hub and furniture article | `/blogs/wardrobe-door-hinge-carpenter-jaipur`, carpenter selector | “Preparing for a carpenter visit”; “Choose a carpenter service” |
| About/contact/policies | Relevant hub and support page | Natural business/support links; avoid repeated exact-match footer blocks |

Use existing `blogRelations.js` matching and expand it only when manual topical relevance is established. Add visible breadcrumb links that agree with schema; redirect ancestors should not be presented as independent content pages. Each important article gets a hub link, the correct booking selector and 2–3 related useful articles. Proposed link priority = relevance (0–5) × business value (0–5) × discovery deficit (1–3); fill discovery deficit from crawl depth/inlink data, not guesswork. Measure reduced orphan/depth counts and assisted bookings; avoid hundreds of sitewide locality links.

## L. CONTENT PLAN

[content-calendar.csv](content-calendar.csv) contains two existing-URL updates per month, November 2026–October 2027, with exact proposed headline, primary/secondary terms, intent, funnel stage, outline, links, CTA and schema. It schedules useful refreshes rather than creating 24 more competing URLs. Reorder by GSC opportunity, service capacity and margin. Prioritize the 18 missing bodies before expansion.

[blog-review.csv](blog-review.csv) lists every one of the 54 active articles. Decisions are **UPDATE** where body is missing, claim checks are needed or locality/intent differentiation needs review; **KEEP** means preserve the existing URL/body pending expert and performance review, not proven high quality. No merge, redirect, delete or noindex has evidence sufficient for execution. Specific overlaps to investigate: `ro-installation` versus `ro-installation-service-jaipur`; `geyser-not-heating-repair` versus its safe-checks guide; Mansarovar refrigerator articles; Mansarovar microwave “repair” versus “service center” articles. Differentiate original purpose at the same URLs first. Similar titles alone do not prove cannibalization.

Every update requires an actual technician/editor review, an accurate scope/exclusion section, a useful answer beyond the excerpt, factual photographs only when available, and a relevant booking link. Record substantive update dates honestly. Correct the visible encoding issue in “A Homeowner?s Booking Checklist” when editing its CMS title; no slug change.

## M. COMPETITOR GAP ANALYSIS

This is sampled page evidence, not a measured national keyword/backlink comparison or a Jaipur rank order.

| Competitor | Observed evidence | LocalPintu response |
|---|---|---|
| [Urban Company Jaipur AC](https://www.urbancompany.com/jaipur-ac-service-repair) | Fetchable service headings, service scopes, prices, booking controls, FAQs and warranty messaging. On-page aggregate figures are not verified Jaipur GBP review counts. | Make existing LocalPintu plan scope and exclusions crawlable; substantiate own support terms; retain own booking UX. |
| [NoBroker Jaipur AC](https://www.nobroker.in/ac-repair-services-in-jaipur) | Sample says AC services are not available in Jaipur yet, despite having a Jaipur URL and links to other services/cities. | Compete on confirmed fulfilment; do not copy unavailable-city landing pages. |
| [Jaipur AC](https://www.jaipurac.com/) and [repair page](https://www.jaipurac.com/ac-repair-jaipur.php) | Visible symptom links, separate visit-charge explanation, area navigation and independent-provider disclosure. | Explain own visit/parts pricing and model suitability clearly; do not replicate a large locality page count. |
| [Hi-Tech](https://hitechservicecenter.com/services/ac-repair), [Raypid](https://www.raypid.com/ac-service), [Just Repair Jaipur](https://justrepairjaipur.in/) | Discovered in current search samples for Jaipur AC/appliance repair. | Add to a fixed localized SERP/GBP comparison panel; strongest position/ratings not established. |
| Justdial | Target domain blocked for this research fetch. | Manual localized sample and authorized tool export required; no invented directory metrics. |
| Sulekha | Target Jaipur AC page could not be retrieved. | Obtain accessible page/keyword/backlink export; do not claim its current content/schema was audited. |
| Housejoy / Mr. Right | No verified current Jaipur evidence in this sample. | Verify actual operating/ranking presence before prioritizing. |

Gap register: **technical**—weak commercial initial HTML; **content**—18 missing bodies; **page/keyword**—specific service intents collapse into broad hubs; **internal links**—interaction-only selection; **trust**—claims need evidence; **local**—GBP/citations unverified; **backlinks/authority**—unknown. For each competitor, DA/DR, referring domains, indexed-page counts, top pages and keyword footprint require same-tool/same-date exports. `site:` result counts are not an indexation audit. Use GSC and historical rank snapshots to identify actual lost competitors.

## N. BACKLINK PLAN

First 30 days: reconcile genuine business listings and recover broken or unlinked mentions supported by evidence. Days 31–60: build an original, technician-reviewed Jaipur appliance-care resource with permissioned real photos and transparent methods. Pitch relevant local news/business editors only when there is useful local information. Investigate Rajasthan business associations and relevant home-maintenance communities for legitimate membership/resources, not bulk directory submission. Manufacturer/service ecosystem links require genuine relationships and permission; never imply authorized status.

Days 61–90: offer factual expert contributions and anonymized aggregated service insights only when data quality/privacy support them; pursue real housing-society and property-management partnerships. Track relevant earned referring domains, referral visits, enquiries and completed jobs. Sponsored placements must be disclosed and appropriately qualified; no paid ranking-link promises, PBNs or automated comments. No outreach has been sent.

## O. SCHEMA PLAN

| Page | Appropriate schema | Conditions |
|---|---|---|
| Home/about/contact | Organization / suitable LocalBusiness, WebSite, WebPage/AboutPage/ContactPage | Verify business model, address, hours, phone and published social profiles. One stable entity ID. |
| Canonical service hub | Service, WebPage, visible BreadcrumbList | Use actual service name and coverage; do not invent city offices or plans. |
| Blog/article | Existing BlogPosting, publisher, real author, dates, ImageObject | Visible article body/author, truthful publication dates; editorial team is not a fabricated technician. |
| Blog listing | CollectionPage/ItemList | Match visible entries; no arbitrary ranking assertions. |
| Visible FAQs | FAQPage if appropriate | No expectation of FAQ rich results for this home-service business. |
| Plans | Offer only when price/scope/currency are visible and current | Dynamic prices must agree with the selected plan; avoid stale generated offers. |
| Reviews | Only authentic, attributable and visibly presented reviews | Do not add AggregateRating to imply eligibility for self-serving LocalBusiness review stars. |

[schema-examples.json](schema-examples.json) also contains minimal Organization/WebSite, Service and an existing article example. These are review examples, not injected production markup. Minimal illustrative service schema at the existing hub (extend only with verified visible facts):

```json
{"@context":"https://schema.org","@graph":[
  {"@type":"Organization","@id":"https://localpintu.com/#business","name":"LocalPintu","url":"https://localpintu.com"},
  {"@type":"Service","@id":"https://localpintu.com/applications/appliance-repair#service","name":"Appliance repair in Jaipur","url":"https://localpintu.com/applications/appliance-repair","provider":{"@id":"https://localpintu.com/#business"},"areaServed":{"@type":"City","name":"Jaipur"}}
]}
```

Use the existing `buildBlogSeo` and safe `serializeSchema` for article templates; do not inject unescaped CMS strings with `dangerouslySetInnerHTML`. Audit the current WebSite `SearchAction`: its `?search=` destination must actually provide the represented search before retaining that claim. Rich Results Test validates supported features, while Schema.org validation covers types without a Google enhancement. [Google FAQ eligibility](https://developers.google.com/search/blog/2023/08/howto-faq-changes) and [review restrictions](https://developers.google.com/search/docs/appearance/structured-data/review-snippet) limit rich-result expectations.

## P. CORE WEB VITALS PLAN

No current field CWV measurements obtained. Do not reuse the August report's local Lighthouse 56/LCP 4.1s as today's live score. Existing responsive WebP/AVIF assets, lazy route chunks and caching are useful foundations, not proof of good field experience.

Measure home, two hubs, a long blog and checkout on mobile/desktop. Use PageSpeed Insights/CrUX and GSC CWV (insufficient field samples must be labelled), plus 3 repeatable Lighthouse runs and DevTools traces. Targets at the 75th percentile: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. [Web Vitals definitions](https://web.dev/articles/vitals).

Investigate actual LCP element versus loader/logo preload; API critical path in `serviceFlow.jsx`; long tasks during selector/plan changes; shared CSS coverage; image intrinsic dimensions; font requests; API cache/TTFB; video and third-party execution. The current build lists a ~276 kB uncompressed entry JS file; that alone is not a CWV failure. Keep GTM/GA4/Ads; use tag timings and duplicate firing evidence before deferring optional work. Do not change attribution or payment behavior for a synthetic score.

Image SEO: retain existing asset URLs; descriptive alt for informative images, empty alt for decoration, correct width/height or aspect ratio, `srcset`/`sizes` for large photography, eager priority only for actual above-fold/LCP media and lazy loading below the fold. Avoid renaming already referenced/indexed images just to add keywords. Existing branded/AI imagery must not be presented as proof of real jobs or technicians.

## Q. AI SEARCH / GEO PLAN

Expose concise factual answers and service scope in crawlable content, tie claims to actual LocalPintu business identity, make support/coverage facts consistent, and add real first-hand explanations. Problem guides should explain safe observations and when a technician is needed; technical repair advice needs expert review. Use manufacturer references where they actually support the model-specific guidance. Do not fabricate expert biographies or citations.

Maintain existing `llms.txt` only as optional factual documentation; it does not establish visibility or replace indexing/content quality. No special markup guarantees AI inclusion. Track identifiable referrals and assisted bookings; manually sample recurring customer questions with date/model/location recorded, treating these as qualitative checks rather than stable ranking metrics. Google's [AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) emphasizes useful original content and standard SEO foundations.

## R. CRO PLAN

Map organic landing → service intent → availability selection → plan view → cart/booking start → submitted request → server-confirmed booking → completed service. Measure each step by landing page, service and device, then cancellation/fulfilment margin. Mobile selector friction and mismatch between article promise and actual plan availability are hypotheses requiring observed sessions/events.

Proposed additive content: plain explanation of visit charge versus repair/parts; genuine support terms adjacent to plan decisions; useful FAQ and contextual booking/phone link; address availability before promising arrival time. Existing pricing, CTA placement, forms and booking behavior remain unchanged in this patch.

| Event | Implementation contract to audit in existing GTM/GA4 |
|---|---|
| `service_view`, `service_category_view` | Emit once when a real entity is shown/selected, not on every rerender. |
| `plan_view` | A real plan shown, with plan ID and displayed currency/value where appropriate. |
| `booking_start`, `booking_submit` | Start and accepted submit are distinct; attempts must not count as success. |
| `booking_success` | Already present in source; verify server-confirmed status and deduplicate by booking ID on refresh/back navigation. |
| `phone_click`, `whatsapp_click`, `form_submit` | Validate existing link/form triggers before adding; a click is not a completed lead/service. |
| `location_selected`, `city_selected`, `service_selected` | Validated selection changes; no precise address, name, phone, email or OTP in analytics. |

Use GTM Preview and GA4 DebugView before/after; preserve current Ads conversion deduplication. Establish one page_view owner between GA4 enhanced measurement, GTM history triggers and React Analytics. Client `document.title` timing can differ from final asynchronous metadata; verify actual payload rather than assuming accuracy. No analytics code was modified.

Weekly GSC/GA4 routine: Monday check data completeness, 7/28-day and seasonal comparisons; Tuesday inspect top lost/gaining page×query cohorts and sitemap/indexing changes; Wednesday review intent-qualified CTR candidates (initial planning threshold ≥500 impressions, position roughly 3–15, compare within similar intent/device/position); Thursday inspect booking conversion and fulfilled service rates; Friday log releases, content decisions and next experiments. Title tests need comparable weeks and stable positions; no universal CTR benchmark.

Alert proposals: investigate ≥25% weekly organic-click decline versus the previous four comparable weeks with at least 100 baseline clicks; use absolute review for smaller volumes; immediate alert for homepage/hub 5xx, accidental noindex/canonical mismatch or sitemap fetch failure; flag booking success drops separately. Thresholds are initial operating rules to tune, not observed LocalPintu statistics. Avoid treating normal reporting lag or seasonal drops as incidents.

## S. 30 / 60 / 90 DAY ROADMAP

**First 30 days — technical + recovery:** deploy reviewed metadata/sitemap artifacts with the matching host config; verify raw/rendered heads and existing booking behavior; collect GSC/GA4/GBP evidence; establish route/equity inventory and real field CWV; correct the highest-value empty articles; diagnose actual decline before attributing causality. Exit: reliable measurement, canonical sitemap and top landing-page evidence.

**Days 31–60 — content + links + local:** finish the 18 body updates with technician review; improve existing high-intent articles using the briefs; add useful contextual links; verify GBP/NAP/service coverage and genuine review process; pilot content rendering with parity tests; run limited evidence-qualified CTR improvements. Exit: useful content, consistent local facts and measured qualified-booking cohorts.

**Days 61–90 — authority + controlled scaling:** evaluate content/booking outcomes; pursue legitimate local editorial relationships; address remaining render/HTTP issues; consider one operationally ready city only after the Jaipur gate; test a small brand/problem cluster only with demand and real capability. Exit: documented economics and repeatable publishing checks, not a page-count target.

## T. EXACT IMPLEMENTATION CHECKLIST

- [x] Inspect current router, metadata, sitemap, blog snapshot pipeline, analytics and public APIs.
- [x] Save timestamped live evidence, including unavailable data boundaries.
- [x] Preserve public route definitions, deep-link redirect behavior and booking controls.
- [x] Share public metadata and add explicit appliance/home-repair hub titles/descriptions.
- [x] Emit consistent robots directives with tracking-only exceptions.
- [x] Generate route-specific initial head metadata without modifying application body/scripts.
- [x] Keep existing blog snapshots and existing sitemap endpoint.
- [x] Exclude compatibility redirects from sitemap; validate data/slug/XML/date input and fail on API failure.
- [x] Add internal host rewrites for generated public heads; no public URL migration.
- [x] Run focused route/blog tests, changed-file lint, production build and all 61 generated sitemap-page head checks.
- [ ] Resolve two pre-existing full-lint failures in a separately scoped functional review; do not misreport global lint as passing.
- [ ] Review/deploy `Frontend/dist` and active hosting configuration together; verify no directory-slash regressions. Run nginx config validation on the actual host before reload.
- [ ] Inspect five representative public URLs in GSC, compare Google-selected canonicals and rendered content.
- [ ] Verify selector, location, cart, login, checkout and booking success in a controlled staging smoke test; do not place paid/live orders for SEO validation.
- [ ] Export GSC/GA4/GTM/GBP/backlink evidence and update the diagnosis and scores.
- [ ] Populate missing article bodies and validate all marketing claims; keep slugs unchanged.
- [ ] Implement entity-aware not-found indexing/HTTP behavior with full route regression checks.
- [ ] Implement content SSG/SSR only with public-data parity, error handling and existing interaction preservation.
- [ ] Validate schema/visible content and support promises; remove unsupported schema assertions only after confirming absence.
- [ ] Measure real CWV and fix evidenced bottlenecks without removing analytics.
- [ ] Activate weekly monitoring, annotate releases and connect organic landing pages to completed services.

Technical references: [JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [canonical consolidation](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [noindex and crawling](https://developers.google.com/search/docs/crawling-indexing/block-indexing), [spam/doorway/scaled-content rules](https://developers.google.com/search/docs/essentials/spam-policies). These support the technical approach; they do not establish LocalPintu's traffic history.
