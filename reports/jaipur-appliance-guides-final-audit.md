# Final predeployment audit for the 20 Jaipur appliance guides

28 November 2026

The 20 guides passed the updated technical, citation and Chrome mobile audit. This pass reused the approved images and preserved URLs. The previous build already verified titles, canonicals, sitemaps, structured-data types, booking links and technical mobile rendering.

Replaced the repeated second FAQ on every guide with a topic-specific question and answer. The visible answers match the FAQ structured data. Added Samsung India maintenance and Faber filter references. All 11 distinct citation destinations returned HTTP 200.

Checked 60 WebP files for format and actual 480, 800 and 1200 pixel widths. Chrome selected article-specific responsive sources with and without JavaScript. Lab LCP ranged from 248 to 1096 ms. Exact normalized duplicate checks passed across the new batch, and five-word overlap checks covered all 81 existing snapshots.

1,300 of 2,200 checks are verified locally (59.1%). The previous count was 1,060. Another 60 are implemented with final verification outstanding. There are zero failures in the current local technical audit. Production deployment, indexing and Search Console data were outside this pass. The dependency report lists outstanding evidence, access and approvals.

| Guide | Local audit | Mobile | Lab LCP | Verified checklist points |
| --- | --- | --- | ---: | ---: |
| [washing-machine-repair-jaipur-water-left-in-drum](https://localpintu.com/blogs/washing-machine-repair-jaipur-water-left-in-drum) | Pass | Pass | 904 ms | 65/110 |
| [fridge-repair-jaipur-door-not-sealing](https://localpintu.com/blogs/fridge-repair-jaipur-door-not-sealing) | Pass | Pass | 948 ms | 65/110 |
| [microwave-oven-repair-jaipur-turntable-stopped](https://localpintu.com/blogs/microwave-oven-repair-jaipur-turntable-stopped) | Pass | Pass | 1096 ms | 65/110 |
| [geyser-repair-jaipur-repeated-power-trips](https://localpintu.com/blogs/geyser-repair-jaipur-repeated-power-trips) | Pass | Pass | 404 ms | 65/110 |
| [ro-service-jaipur-filter-service-record](https://localpintu.com/blogs/ro-service-jaipur-filter-service-record) | Pass | Pass | 572 ms | 65/110 |
| [washing-machine-service-jaipur-detergent-residue](https://localpintu.com/blogs/washing-machine-service-jaipur-detergent-residue) | Pass | Pass | 648 ms | 65/110 |
| [refrigerator-repair-jaipur-uneven-compartment-cooling](https://localpintu.com/blogs/refrigerator-repair-jaipur-uneven-compartment-cooling) | Pass | Pass | 572 ms | 65/110 |
| [microwave-repair-jaipur-unresponsive-keypad](https://localpintu.com/blogs/microwave-repair-jaipur-unresponsive-keypad) | Pass | Pass | 564 ms | 65/110 |
| [geyser-service-jaipur-hot-water-runs-out](https://localpintu.com/blogs/geyser-service-jaipur-hot-water-runs-out) | Pass | Pass | 572 ms | 65/110 |
| [ro-repair-jaipur-low-tap-flow](https://localpintu.com/blogs/ro-repair-jaipur-low-tap-flow) | Pass | Pass | 576 ms | 65/110 |
| [samsung-washing-machine-repair-jaipur-error-code-visit](https://localpintu.com/blogs/samsung-washing-machine-repair-jaipur-error-code-visit) | Pass | Pass | 600 ms | 65/110 |
| [lg-refrigerator-repair-jaipur-clicking-noise](https://localpintu.com/blogs/lg-refrigerator-repair-jaipur-clicking-noise) | Pass | Pass | 540 ms | 65/110 |
| [ifb-microwave-repair-jaipur-convection-mode-fault](https://localpintu.com/blogs/ifb-microwave-repair-jaipur-convection-mode-fault) | Pass | Pass | 656 ms | 65/110 |
| [electric-geyser-service-jaipur-replacement-site-readiness](https://localpintu.com/blogs/electric-geyser-service-jaipur-replacement-site-readiness) | Pass | Pass | 248 ms | 65/110 |
| [kent-ro-service-jaipur-filter-alarm-checklist](https://localpintu.com/blogs/kent-ro-service-jaipur-filter-alarm-checklist) | Pass | Pass | 648 ms | 65/110 |
| [kitchen-chimney-repair-jaipur-fan-noise](https://localpintu.com/blogs/kitchen-chimney-repair-jaipur-fan-noise) | Pass | Pass | 596 ms | 65/110 |
| [kitchen-chimney-service-jaipur-baffle-filter-care](https://localpintu.com/blogs/kitchen-chimney-service-jaipur-baffle-filter-care) | Pass | Pass | 572 ms | 65/110 |
| [kitchen-chimney-installation-jaipur-duct-and-mounting-checklist](https://localpintu.com/blogs/kitchen-chimney-installation-jaipur-duct-and-mounting-checklist) | Pass | Pass | 620 ms | 65/110 |
| [kitchen-chimney-repair-and-cleaning-jaipur-grease-and-weak-suction](https://localpintu.com/blogs/kitchen-chimney-repair-and-cleaning-jaipur-grease-and-weak-suction) | Pass | Pass | 588 ms | 65/110 |
| [best-kitchen-chimney-service-jaipur-compare-service-quotes](https://localpintu.com/blogs/best-kitchen-chimney-service-jaipur-compare-service-quotes) | Pass | Pass | 624 ms | 65/110 |

[Full checklist](jaipur-appliance-guides-110-point-checklist.csv) · [External dependencies](jaipur-appliance-guides-external-dependencies.md)

## Keyword mapping aur opening answer verification

20/20 rendered guides passed the Jaipur keyword, pincode booking and concise opening-answer checks. Public competitor references are documented. Search volume, measured difficulty, Trends and Google featured snippet selection still require external evidence. Deployment and Google indexing remain outside this pass.

All 20 guides passed the source-date, visible-date and schema comparison and the rendered homeowner guidance check.

The weekly workflow now includes an independent predeployment job that builds the frontend, audits these 20 static pages and checks their citation links. It uploads JSON results per guide and has no deployment step. The same checks can run against an existing local build with `npm run --silent seo:audit:jaipur-appliance -- --outbound`. Scheduled execution still needs the workflow on the repository's default branch with Actions enabled.

All 20 static and mobile booking CTAs matched the authored category. Local Chrome navigated to each booking URL and recorded a single booking-click event carrying that guide's slug. Production conversion rates remain unverified.
