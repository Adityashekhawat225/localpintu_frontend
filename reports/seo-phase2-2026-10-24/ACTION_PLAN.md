# SEO PHASE 2 ACTION PLAN — LocalPintu

24 October 2026. This phase adds audit evidence, editorial instructions and offline analysis tools only. No application source, UI, navigation, booking, API, payment, authentication, analytics, database record or existing URL was changed. Phase 1 metadata/sitemap work was not repeated.

**CONFIRMED** means observed in the current public API, raw HTML or inspected source. **HIGH CONFIDENCE** means a strongly supported proposed action, not a measured ranking outcome. **HYPOTHESIS** requires additional evidence. **DATA REQUIRED** means the necessary data was unavailable. Recommendations below are labelled; no ranking, traffic or authority number is invented.

Read [execution queue](execution-queue.csv) for the required problem → evidence → SEO/business impact → exact action → target/intent → implementation → priority → validation fields. Supporting files include [fresh evidence](evidence.json), [service capability](service-capability.csv), [54-article review](all-blog-actions.csv), [content-gap screening](content-gap-register.csv), [18 recovery briefs](empty-blog-briefs.md), [observed links](internal-links-observed.csv), [incoming links](incoming-links.csv), [proposed contextual links](contextual-link-proposals.csv), [keyword additions](new-keyword-candidates.csv), [intent overlap](intent-overlap-review.csv) and [image audit](image-audit.csv).

## 1. Ranking Recovery

**DATA REQUIRED:** The supplied prompt reports stronger historical performance, but no historical GSC export is attached or found in the targeted workspace search. Treat the decline as user-reported, not quantified or explained. No penalty, algorithm update, lost ranking or competitor displacement is confirmed.

Obtain GSC Domain-property Search results exports for the latest complete 28 days, previous comparable 28 days, the same period last year and the sustained peak period. Exclude incomplete reporting days; record exact dates, search type, country, device and filters. Export Queries and Pages separately; page×query data through an authorized API/BigQuery export is preferable for query ownership. Do not mix scopes or assume UI row limits capture the full query set. Also export Indexing, submitted sitemaps, manual actions/security and selected URL Inspection results. Provide files locally; credentials are unnecessary.

**HIGH CONFIDENCE action:** Build separate brand/nonbrand and service cohorts; quantify click and impression deltas before explaining them. Compare CTR at similar position/device/intent. Average position is not a fixed ranking. Query omissions can reflect anonymization/truncation. Overlay release dates and seasonality only after locating the change point. Relate GA4 organic landing-page sessions/booking_success to completed-job aggregates, without modifying GA4/GTM or sharing personal customer data.

Use [compare-gsc.py](compare-gsc.py) on same-scope English GSC CSV exports:

```powershell
python compare-gsc.py --old old-queries.csv --current current-queries.csv --dimension query --output query-comparison.csv
python compare-gsc.py --old old-pages.csv --current current-pages.csv --dimension page --output page-comparison.csv
```

It recalculates CTR, retains missing data as missing and groups average positions. It rejects malformed/duplicate aggregate rows. It cannot infer query→page ownership from separate tables. No actual GSC comparison has been run.

## 2. Lost Keywords

**DATA REQUIRED:** No named query can honestly be labelled lost. [Query recovery template](query-recovery-template.csv) contains the requested columns without fictional rows:

| Query | Old Performance | Current Performance | Change | Target URL | Action | Priority |
|---|---|---|---|---|---|---|
| DATA REQUIRED | GSC export needed | GSC export needed | Not calculated | Requires page×query evidence | Compare matched exports | P0 data prerequisite |

**HIGH CONFIDENCE action:** Sort verified declining queries by lost qualified clicks and completed-service potential; distinguish disappearance from export omission. Attach the existing target page only after inspecting its query distribution. Do not expand unrelated keywords merely to recover a click total.

## 3. Lost Pages

**DATA REQUIRED:** Page traffic/positions and Google indexing were not obtainable through public HTTP. [Page recovery template](page-recovery-template.csv) preserves blank measurement columns. HTTP 200 and published content do not prove indexing.

| Page | Old Clicks | Current Clicks | Old Position | Current Position | Issue | Action |
|---|---|---|---|---|---|---|
| DATA REQUIRED | Unknown | Unknown | Unknown | Unknown | Historical loss unmeasured | Join GSC page cohorts to current content/link evidence |

**HIGH CONFIDENCE action:** Start with both existing booking hubs and the 18 body-missing articles; inspect historical landing performance and backlinks. Preserve every slug. Do not treat Phase 1 sitemap exclusions as page deletion or loss of equity.

## 4. Quick Wins

These are **content/measurement opportunities**, not falsely labelled position-4–20 keywords.

1. **CONFIRMED problem / HIGH CONFIDENCE action:** 18 active articles still have empty `content`. Prepare the exact same-URL editorial work in [recovery briefs](empty-blog-briefs.md), starting with `geyser-not-heating-repair`, `best-water-purifier-repair-service-in-jaipur`, `electrician-service-in-jaipur` and `washing-machine-drum-repair`. Order is provisional business/seasonal judgment until actual demand and margin arrive.
2. **CONFIRMED:** All 54 article snapshots already include their mapped booking selector link. Preserve those links; adding the same CTA again is not a useful advanced linking pass.
3. **CONFIRMED sample / HIGH CONFIDENCE action:** Several commercial articles have zero incoming links from the other 53 sampled article snapshots. Add a small number of genuinely contextual links from the relevant problem guides after editorial approval; exact source/target/anchor/placement proposals are in the link CSV. This is not proof of whole-site orphaning or missing Google indexation.
4. **CONFIRMED:** The active `TV / Desktop / Laptop` category only has an LED TV check-up plan in this catalogue snapshot. Scope the keyword research to that plan. Desktop/laptop service is not established by the category name.
5. **DATA REQUIRED:** Import ranking data to prioritize genuine 4–10, 11–20 and CTR opportunities before changing more metadata. Do not repeat Phase 1 title changes without evidence.

## 5. Position 4–10 Opportunities

**DATA REQUIRED:** No verified list exists yet. Use [ranking opportunities template](ranking-opportunities-template.csv). For average position 4–10, review current impressions, matched intent, page/query CTR and booking value. Select the existing page with the strongest relevant evidence; compare the actual localized SERP before changing content.

**HIGH CONFIDENCE action:** First improve missing answers and useful inlinks on proven commercial candidates. Measure over comparable 28-day windows; annotate release date, watch position/query mix and compare against unmodified similar pages. Do not promise a move from #7 to #3.

## 6. Position 11–20 Opportunities

**DATA REQUIRED:** Apply the same process to average positions >10 through 20. The helper labels this cohort “11–20” while retaining fractional GSC averages. Separately retain >20 through 30 as a later queue, not first-priority quick wins.

**HIGH CONFIDENCE action:** Diagnose whether the gap is wrong intent, absent useful body, poor contextual discovery or authority. A low-rank problem article cannot always be turned into a commercial landing page without losing its useful intent. Weight opportunity by observed impressions × business relevance × confidence ÷ effort, using actual inputs rather than invented scores.

## 7. CTR Opportunities

**DATA REQUIRED:** Current impressions/CTR by query and page are missing. Phase 1 titles/descriptions remain intact. No page is declared low-CTR based on a subjective title review.

**HIGH CONFIDENCE proposed experiments, only after eligibility:** For `electrician-service-in-jaipur`, test “Electrician Services in Jaipur | LocalPintu” with a description explaining available work and checking location/plan scope. For `geyser-not-heating-repair`, test “Geyser Not Heating? Jaipur Service Options | LocalPintu” with an accurate symptom/booking-preparation description. For `air-conditioner-repair-services-start-from-199`, retain its URL and verify the price claim before any snippet promotes ₹199. Use the existing Phase 1 service briefs as draft variants rather than automatically replacing metadata again.

Test one intent cohort at a time. Keep a baseline, inspect Google's displayed snippet and compare matched position/device. Trust language needs evidence; no “best,” emergency arrival, warranty or authorized status unless substantiated.

## 8. Content Decay

**DATA REQUIRED:** Decay means declining performance over time; a missing body alone does not establish it. Need at least current/pre-decline/peak comparisons and update history. Competitor page freshness alone does not prove a changed search intent.

**HYPOTHESIS:** Locality overlaps and a legacy price-led AC article could reduce usefulness if claims no longer match the service catalogue. Review facts, dates and current plan scope. **HIGH CONFIDENCE action:** Update only evidenced deficiencies. `all-blog-actions.csv` and `content-gap-register.csv` are automated body/claim/topic screening, not a complete technician or SERP editorial review. They separate bodies that exist from missing content; KEEP is provisional preservation, not a quality certification.

## 9. Blog Recovery

**CONFIRMED:** Fresh detail-API inspection still finds 54 active articles, including the same 18 missing bodies. Excerpts exist; “missing body” does not mean the entire page is blank.

Each missing article receives provisional **B — Rewrite**, because the topic has apparent service relevance but evidence of historical SEO value is absent. Promote to **A — Restore and expand** when a prior body/backup or genuine traffic/link equity is supplied. **C/D/E — Merge, Redirect, Noindex/Delete** are not justified by empty content alone. No destructive action is proposed for execution.

Per-URL [recovery table](empty-blog-recovery.csv) records business relevance, exact booking destination, data gaps and validation; [briefs](empty-blog-briefs.md) include matched real plan names, content focus, outline, FAQ prompts, local-proof and trust gates. Locality articles are held for verified local facts before publishing similar text under different area names.

**HYPOTHESIS:** Ten title-token overlap pairs need intent review. Priority examples: the two Mansarovar microwave repair/service-center pages; the Mansarovar refrigerator variants; `ro-installation` versus `ro-installation-service-jaipur`. Keep both until query overlap, alternating rankings, intended purpose and link equity are known. Automated similarity is only a screening signal. A city service page and symptom guide may properly coexist.

Editorial publication would change visible content, so it remains a separately reviewable action under your no-existing-content-change constraint. No hidden SEO copy or search-engine-only text has been added.

## 10. Topical Authority

**HIGH CONFIDENCE proposed clusters, all using existing URLs:**

| Cluster | Existing commercial/interim owner | Existing supporting guides | Distinctive improvement |
|---|---|---|---|
| AC | `/blogs/best-ac-repair-and-service-in-jaipur` | `ac-not-cooling-safe-checks-jaipur`, `ac-service-vs-repair-jaipur`, `ac-shifting-installation-checklist-jaipur` | Distinguish check-up, cleaning, installation and uninstallation with actual plan scope |
| Washing machine | `/blogs/best-washing-machine-repair-service-in-jaipur` | `washing-machine-not-draining-jaipur`, `washing-machine-maintenance-guide-jaipur` | Separate machine-type suitability and symptom observations from repair diagnosis |
| Refrigerator | `/blogs/fridge-cooling-repair-service` | `refrigerator-not-cooling-guide-jaipur`, `refrigerator-making-noise-jaipur` | Single/double/side-by-side/freezer check-up distinctions |
| Geyser | `/blogs/door-step-geyser-repair-and-installation-service` | `geyser-not-heating-water-safe-checks-jaipur`, `geyser-installation-checklist-jaipur` | Installation preparation versus heating assessment; no DIY electrical instructions |
| RO | `/blogs/best-water-purifier-repair-service-in-jaipur` | `ro-water-purifier-low-flow-guide-jaipur`, `ro-water-purifier-leaking-service-jaipur` | Service/check-up versus replacement parts; no unsupported water-quality promises |
| Microwave | `/blogs/microwave-oven-repair-service-in-jaipur` | `microwave-not-heating-safe-checks-jaipur` | Service versus inspection; avoid suggesting cabinet disassembly |
| Chimney | `/blogs/best-kitchen-chimney-repair-service-in-jaipur` | `kitchen-chimney-cleaning-service-jaipur`, `chimney-installation-service` | Island versus wall-mounted, cleaning versus check-up |
| Carpenter | `/blogs/furniture-repair-and-service-in-jaipur` | `wardrobe-door-hinge-carpenter-jaipur` | Measurements/materials/assessment scope |

Article slugs in the supporting column are under `/blogs/`. All cluster ownership is provisional pending GSC. Supporting guide → service-intent article → existing selector is an editorial relationship, not a new routing architecture. Do not create a page for every problem variation.

## 11. Service Page Optimization

**CONFIRMED:** 12 active categories have a total of 42 active related plans in the sampled storefront hierarchy. See actual names in [service capability](service-capability.csv). This is narrower evidence than verified delivery capacity or brand authorization.

**HIGH CONFIDENCE proposed work:** For `/applications/appliance-repair`, prepare concise descriptions of washing-machine check-up/service/installation, refrigerator types, microwave service/check-up, RO service/installation, geyser scope, chimney types, LED TV check-up and AC plans. For `/applications/home-repair`, describe only the actual Electrician, Painter, Carpenter and Plumber Support plan scope until detailed operational inclusions are verified.

Do not promise blanket repair coverage, extra materials, arrival time or warranty. The visible plan/price controls remain unchanged. Any supporting copy, FAQs or visible links must be reviewed before integration because they affect displayed content. Brands, technician credentials, warranty and local case studies are **DATA REQUIRED**. Keep existing pricing logic and current URL parameters.

## 12. Internal Linking

**CONFIRMED:** 479 internal anchor observations were extracted from raw HTML of 54 articles. They include breadcrumbs, related links and CTA blocks; they are not 479 distinct contextual editorial links. All 54 existing mapped selector CTAs were found. Full rendered homepage/navigation graph, traffic and backlink authority are **DATA REQUIRED**.

`incoming-links.csv` lists actual sampled source pages for every article. Zero incoming **article** links were observed for examples including `best-ac-repair-and-service-in-jaipur`, `ac-gas-filling`, `fridge-cooling-repair-service` and `electrician-service-in-jaipur`. Do not call them sitewide orphans: the journal listing may link to them.

**HIGH CONFIDENCE action:** Prioritize the missing relevant source→target links in [contextual proposals](contextual-link-proposals.csv). Seven proposed source/target pairs were absent; one already existed and is marked VERIFY, not ADD. Add one meaningful link at the cited paragraph location, with natural anchors. Retain the existing selector CTA. Sources are chosen for topical relevance, not claimed high traffic/authority. Use the GSC/link-export data later to prioritize higher-value sources. Validate link destinations and content context; measure discovery/inlinks and assisted bookings rather than link count alone.

## 13. Jaipur Local SEO

**DATA REQUIRED:** Actual pincode fulfilment, staffing, GBP ownership/categories/reviews and map-grid visibility. No locality is declared serviceable solely from a blog title.

**HIGH CONFIDENCE action:** Evaluate Mansarovar, Vaishali Nagar, Malviya Nagar, Jagatpura, Jhotwara, C-Scheme, Raja Park, Durgapura, Sanganer, Pratap Nagar, Sodala, Shyam Nagar, Vidyadhar Nagar, Tonk Road, Ajmer Road, Nirman Nagar and Civil Lines against actual bookings/capacity and search demand. Also reconcile existing Khatipura/Murlipura content. Prioritize improving existing locality articles with genuine operating details before considering new pages.

For each area record verified pincodes, supported plans, booking completion, cancellations, unique useful access/appointment context and responsible operator. Check website/GBP name, phone, address or service-area setup, opening hours and services. Service area is not an office address. Photos/reviews must be genuine and permissioned. Obtain GBP exports and date-stamped identical-location competitor samples; no fake local listings or incentivized review filtering.

## 14. India Expansion

**HIGH CONFIDENCE framework / DATA REQUIRED city choices:** Jaipur → operationally ready Rajasthan city → one ready national city. Do not select cities by population alone. Require live fulfilment, supported plans, local support ownership, completed-service economics, original city facts and booking readiness before any new indexable page.

No city URLs or doorway pages are created in this phase. A future city pilot is separately reviewed because it may need UI/routing/availability work. Stop expansion if leads cannot be fulfilled or content is interchangeable. Use a small pilot and assess actual qualified bookings before scaling.

## 15. Competitor Gaps

These are sampled page observations, not proof that competitors outrank LocalPintu for a given query.

| Competitor | Evidence classification | Observation and exact response |
|---|---|---|
| [Urban Company Jaipur AC](https://www.urbancompany.com/jaipur-ac-service-repair) | CONFIRMED retrieved page | Separates service groups, shows work scope and booking options. Prepare LocalPintu's own plan-scope explanations; do not copy content, prices or guarantees. |
| [Justdial Jaipur AC](https://www.justdial.com/Jaipur/AC-Repair-Services/nct-10890481) | CONFIRMED retrieved page; cached sample may be older | Supports provider/area/charge comparison with locality-labelled listings. LocalPintu should clearly explain its own fulfilment and estimate process. Directory ratings are not LocalPintu/GBP metrics. |
| [NoBroker Jaipur AC](https://www.nobroker.in/ac-repair-services-in-jaipur) | CONFIRMED retrieved page | Sample explicitly says unavailable in Jaipur. Availability proof is more useful than copying a city URL pattern. |
| [Sulekha Jaipur AC](https://www.sulekha.com/ac-repair-services/jaipur) | DATA REQUIRED | Fetch returned 403; no current content/schema comparison claimed. |
| Jaipur AC / Hi-Tech | DATA REQUIRED for current fetch | Phase 1 discovered these candidates; fresh target fetches failed. Keep in localized research panel, not a declared rank order. |

Keyword footprint, referring domains, authority, historical SERP features and competitor displacement remain **DATA REQUIRED**. Export same-date India/Jaipur keyword and backlink comparisons from an authorized research tool. Compare exact intent pages, not just domain brands. A competitor having a topic does not establish LocalPintu's absence from rankings.

## 16. Keyword Gaps

**CONFIRMED catalogue / HIGH CONFIDENCE candidates:** `intent-expansion.csv` has 126 plan/category-derived candidates; 92 are exact-string additions to the Phase 1 inventory. These are not 92 proven competitor gaps, unique intents or measured search volumes. Deduplicate semantic intent before implementation.

`new-keyword-candidates.csv` targets existing canonical hubs with separate existing booking-selector destinations. The broad canonical hub is not an independently optimized page for every category query; existing service articles remain interim search-intent targets from the cluster map. Twelve problem/solution recommendations in [problem-solution map](problem-solution-map.csv) identify existing pages for expert-reviewed sections.

Dishwasher, cooler, heater, generic home cleaning and desktop/laptop keywords are excluded from this phase's active service expansion because matching active plans were not verified. “TV / Desktop / Laptop” generates only LED TV check-up candidates. Brand expansion requires documented model competence and demand. Search-language improvements should be natural phrases, not literal awkward copies of admin plan labels.

## 17. Backlink Gaps

**DATA REQUIRED:** No verified list of sites linking to competitors but not LocalPintu is available. [Backlink gap template](backlink-gap-template.csv) is intentionally empty, not a fabricated prospect list. Obtain competitor/LocalPintu referring-page exports with target, status, link attributes and timestamps; verify pages manually and deduplicate domains.

**HIGH CONFIDENCE process:** A = directly relevant Jaipur/home-service editorial resource; B = real Rajasthan business/homeowner ecosystem; C = weak topical/geographic relevance; D = spam/manipulation. Pursue only A/B after verifying a legitimate reason for the link. Use real partnerships, expert contributions and useful resources; no PBNs, bulk directories, bought ranking links or automated outreach.

Potential linkable assets (not created/published): an expert-reviewed Jaipur booking-preparation checklist attached to existing appliance guidance; a dated explanation of visit charges versus repair estimates using actual plans; anonymized seasonal service insights only after reliable aggregated data exists. No invented survey or statistics. No outreach sent.

## 18. E-E-A-T

**DATA REQUIRED:** Real technician credentials/history, review permissions, job photography, verified guarantees and completed-service statistics. Existing text claiming trust is not independent evidence.

**HIGH CONFIDENCE action:** Maintain an evidence register tying each published claim to an owner/source/review date. Use genuine company/support information, actual service process and applicable policies. Commission technician review of specific problem articles; do not label all articles “expert-reviewed” merely because an editorial template exists. Real photography is stronger evidence only when it actually depicts the business/job and can be used with permission.

**CONFIRMED limited image audit:** `image-audit.csv` records the article snapshot images, alt text and dimensions. It does not measure image bytes, confirm authenticity or assess the rendered service-hub images. Do not replace images, add visible captions or rename indexed assets automatically. Verify alt relevance against the image and the actual page topic; avoid keyword stuffing. Service-page image context requires a separate rendered inspection.

## 19. Entity SEO

**HIGH CONFIDENCE entity relationship map:**

```text
LocalPintu organization
  → existing appliance-repair and home-repair hubs
  → 12 catalogue categories → actual active child services/plans
  → Jaipur (business focus; exact delivery coverage requires verification)
  → existing service articles ← related symptom/preparation guides
  → existing booking selector → existing booking journey
  → contact/about/policy information (verify against operational/GBP records)
```

Brands, additional cities and technician Person credentials join the graph only with evidence. Do not add schema for invisible services or manufacture a city office. This phase does not repeat Phase 1 schema changes. Check consistency of actual business facts across website, GBP and legitimate profiles once owner exports are available.

## 20. AI Search / GEO

**HIGH CONFIDENCE editorial approach:** Write concise accurate answers, clear service-versus-inspection distinctions, useful FAQ responses and first-hand reviewed explanations. Link supporting guides to relevant commercial intent. Use manufacturer references only when a specific assertion genuinely needs them. No guaranteed AI Overview, ChatGPT, featured-snippet or PAA inclusion.

**DATA REQUIRED:** Actual SERP feature opportunities and AI referral outcomes. Record query, location, device/date and observed answer before calling a feature gap. Image/video opportunities require genuine assets and permission; no video or imagery was fabricated. AI visibility should support qualified enquiries, not replace the booking-based success measure. Do not add hidden answer blocks or manipulative schema.

## 21. Seasonal SEO

**HYPOTHESIS seasonal demand; HIGH CONFIDENCE planning cadence:** The following is an editorial scheduling hypothesis, not LocalPintu search-volume history. Validate with the same months in GSC and completed jobs. Reuse the Phase 1 calendar instead of creating another mass publication queue.

| Window | Verified catalogue scope | Existing content work | Validation gate |
|---|---|---|---|
| Nov–Jan | Geyser check-up/installation/service, microwave | Complete geyser missing bodies; installation preparation; microwave scope | Actual cold-season impressions, fulfilment, booking value |
| Feb–Apr | AC check-up/service/installation | Refresh AC service-vs-repair and installation guides before demand | Confirm current plans and search changes; no promised arrival time |
| Apr–Jun | Refrigerator, AC, water purifier | Cooling symptoms, plan differences, low-flow guide | Actual seasonal query and booking trends |
| Jun–Sep | Electrician/Plumber Support, appliance assessment | Booking-preparation and scope clarity | Do not invent flood/emergency/electrical repairs covered by generic plans |
| Festive planning | Chimney cleaning and available appliance plans | Chimney scope and maintenance guidance | Dates/demand/availability verified; generic home cleaning is not assumed |

## 22. 90-Day Growth Plan

**Days 1–30 — HIGH CONFIDENCE execution:** Collect GSC exports and complete recovery/position/CTR tables. Review the 18 briefs with subject experts and operations. Prioritize confirmed commercial opportunities; prepare contextual additions only where missing. Review ten overlap hypotheses using actual page×query data. No merge/noindex/URL changes. Exit: reliable baseline, prioritized measured opportunities and publish-ready reviewed content proposals.

**Days 31–60 — HIGH CONFIDENCE execution:** After explicit review of visible editorial changes, update selected existing articles and contextual links using the existing CMS workflow; keep URLs/UI/logic intact. Validate raw/rendered content and existing selector behavior. Verify Jaipur GBP/NAP/coverage evidence, prioritize actual competitor keyword gaps and legitimate A/B backlink prospects. Build one original useful resource only with real expertise/data. Exit: useful content, measurable discovery and qualified-booking outcomes.

**Days 61–90 — DATA REQUIRED expansion gate:** Consider one Rajasthan city and later one national city only with proven capacity, local proof and acceptable completed-service economics. Continue seasonal refreshes and ranking recovery. Launch legitimate PR only with an evidence-backed asset and separately authorized communications. Review 28-day cohorts, cancellations and completed services; do not scale on vanity impressions.

### Review and quality-control gate

Before any later website edit: verify existing target/selector URLs, correct contextual intent, unchanged canonical/noindex, no duplicate primary page, no unsupported plan/brand/locality promise, no fabricated expertise/reviews/schema and no altered booking/API/analytics behavior. Existing visible content or functionality changes remain review-only under the user's constraint. This phase's concrete output is the execution pack and offline comparison tool, not a claim of deployed ranking recovery.
