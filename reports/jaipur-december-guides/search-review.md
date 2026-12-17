# Jaipur service guides | 17 December 2026

## Search intent and competition

The nine new articles answer decisions before a booking. Main service pages remain the destinations for choosing a plan. The supplied 16-month Search Console screenshots showed 9,573 impressions for washing machine repair Jaipur and 2,197 for AC installation Jaipur. These are historical site observations. They cannot predict the new pages' performance.

| Search theme | Competing content or existing coverage | Question targeted by the new guide |
| --- | --- | --- |
| Washer | [Urban Company Jaipur](https://www.urbancompany.com/jaipur-washing-machine-repair) and the existing LocalPintu washer service guide | Is water coming from the door, drawer or drain at a particular stage? |
| Fridge | Existing door-seal guides and [Samsung India](https://www.samsung.com/in/support/home-appliances/how-to-address-condensation-or-sweating-in-your-samsung-refrigerator/) | What is the difference between brief misting and a recurring puddle? |
| RO | Existing weak-tap guide and [INEX Jaipur](https://inexro.com/services/) | Why does the first glass pour normally while the tank takes longer to refill? |
| Microwave | Existing keypad and turntable articles | Does the clock reset when a programme stops? |
| Geyser | Existing no-heat article | What changed between the first hot shower and a cold second shower? |
| Kitchen chimney | Existing low-suction article | Is a new rattle related to speed, cabinet work or filter fit? |
| AC | [Hi-Tech Jaipur](https://hitechservicecenter.com/services/ac-installation) and [Daikin India](https://www.daikinindia.com/faqs) | Which charges apply at each address and who transports the units? |
| Wedding driver | [Otoddy Jaipur](https://otoddy.com/driver-on-rent-in-jaipur) and existing hourly guide | How do waiting time and a late return affect the plan? |
| Airport driver | Existing own-car plans and [airport parking](https://jaipur.adaniairports.com/en/airport-services/parking) | Who takes the car back and how do delays affect the assignment? |

Broad repair and driver searches face marketplace competition. Start with the narrower symptom or journey terms in keyword-map.csv. Watch both driver URLs for overlap on generic searches. Compare clicks and booking events by page before consolidating. The FAQs are editorial questions. No verified People Also Ask export, live keyword difficulty, trend volumes or competitor backlink dataset was available.

## Evidence and limits

Mobile lab results are a local simulation with external HTTPS blocked. The latest run scored 76 to 98 for performance and 100 for accessibility. Prioritise the washer and wedding driver for repeat testing with production analytics after launch. Field INP and real search rankings require live data. References returned HTTP 200 at review. The examples and generated covers are illustrative. No third-party publishing, reviews or Business Profile changes were made.

## Verification and follow-up

Run from Frontend after a production build.

- `npm run seo:check:setup` checks the generated pages, images, metadata, links and schema. `node scripts/check-moving-guides.mjs --mobile` adds a 360px Chrome pass with JavaScript disabled.
- `node scripts/report-setup-guides.mjs` refreshes the offline preview and CSV. Similarity compares five-word sequences against other local articles. Short text overlap is not external plagiarism detection. Exact phrase counts are diagnostics, not targets.
- After publishing, set ALL_BLOGS_SITE_URL to https://localpintu.com and run `node scripts/monitor-all-blogs.mjs`. Check the final response, expected canonical and article body, since the server may return the homepage for unknown paths.
- With authorised GSC_PROPERTY and GSC_ACCESS_TOKEN in the environment, `npm run seo:monitor:setup` reads URL inspection and 28 days of final page and query metrics ending three days ago plus totals for the preceding 28 days. The report highlights queries shared by these 16 pages. It does not submit URLs. The weekly GitHub Actions job requires the workflow on the default branch and authorised Google identity settings. Compare equivalent periods after Google recrawls. Check whether two articles surface for the same query before consolidating anything.
- Prioritise indexing errors first, then high-impression queries with weak CTR at similar positions. Check service clicks alongside organic visits. Review the displayed price date after catalogue changes and rebuild. Inspect mobile field metrics in Search Console when enough visits exist.
- Only add named technician reviews, Person data, video markup or testimonials when genuine attributable material is available. No paid links, ratings or third-party endorsements are claimed.
