# Jaipur outreach and review plan

No messages, submissions or social posts have been sent. Use only after checking the published URL, canonical and current prices. Record the editor, permission, date, target URL, referral visits and attributed bookings. Check actual placements before counting links.

| Guides | Relevant audience | Editorial pitch | Distribution |
|---|---|---|---|
| Washer and fridge | Mansarovar and Vaishali Nagar resident associations | Offer a one-page water leak and condensation reporting checklist for tenant newsletters | Share a short photo checklist with moderator approval |
| RO and geyser | Apartment maintenance committees and local consumer desks | Compare supply schedules and household demand before authorising a replacement | Submit a guest Q&A with a named professional only after review |
| Microwave and chimney | Kitchen installers and appliance trade editors | Prepare an appliance symptom log after kitchen remodelling | Offer an original diagram and link to the relevant checklist |
| Split AC | Moving companies, housing societies and Jaipur city desks | Compare a two-address shifting quote including access and materials | Offer a printable quote worksheet without paid link requirements |
| Wedding driver | Jaipur venue coordinators and wedding publications | Explain midnight waiting and key handover in a private car | Pitch the timeline as a guest column |
| Airport driver | Travel editors and family travel groups | Who returns the car after drop-off and what if the flight is delayed? | Share the handover checklist and official parking information |

## Citations and backlink research

Use build-evidence.json as the website baseline. Confirm name, phone, address, website and service area against the owner-managed Business Profile before updating any directory. Review existing Google, Bing Places and Justdial listings for duplicate records. Seek corrections with permission. No new location claims or incentives for reviews.

For each topic use competitors.md to select comparable providers. Obtain dated referring-domain exports for LocalPintu and those competitors. Deduplicate by domain, exclude spam, paid directories and irrelevant national listings, then prioritise relevant editorial pages linking to two or more competitors but absent from LocalPintu. Check mentions manually before requesting attribution. No referring-domain gap has been measured yet.

## Refresh and QA

From Frontend after a production build, run node scripts/check-moving-guides.mjs --mobile, node scripts/verify-dec17.mjs and node scripts/report-setup-guides.mjs. Run node scripts/lab-setup-guides.mjs for mobile simulations. On the washer and wedding pages repeat three times with analytics enabled after launch and inspect long tasks. Review real field LCP, CLS and INP when available.

After owner deployment run node scripts/live-setup-guides.mjs. Check the actual article heading as well as HTTP status. A 200 homepage fallback fails the test. Review missing-path handling with the hosting owner. Once authorised, use the read-only setup monitor to compare consecutive 28-day periods. Prioritise queries gaining impressions but losing clicks at comparable positions. Check both driver URLs for shared generic queries. Compare booking clicks before changing titles or merging content. Rebuild when catalogue prices change and recheck source links quarterly.
