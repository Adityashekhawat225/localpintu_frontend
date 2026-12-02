# Cannibalization review for the 20 November 28 guides

The booking catalogue owns broad transactional Jaipur appliance searches. The guides answer specific repair and maintenance decisions and lead to the appropriate booking category. The local keyword sheet records all 20 intended queries and links to older counterpart pages. Title, navigation and canonical evidence identifies possible overlap. Actual search-query crossover requires Search Console page and query data.

| Cluster | Potential overlap | Implemented distinction |
| --- | --- | --- |
| Washer | Broad washing machine repair and service | Drain failure, detergent residue and Samsung error-code diagnosis |
| Fridge | Fridge and refrigerator are synonyms | Door sealing, warm fridge with cold freezer, and LG clicking |
| Microwave | Microwave repair and microwave oven repair overlap | Stationary turntable, unresponsive keypad and IFB convection fault |
| Geyser | Geyser repair and geyser service both match generic service searches | Repeated breaker trips, hot water depletion and electric geyser replacement |
| RO | RO repair, RO service and Kent maintenance overlap | Filter records, slow tap flow and a model-specific Kent alarm |
| Chimney | Repair, service, cleaning and best-service comparison overlap | Fan noise, baffle filter care, installation ducting, weak suction and quote comparison |

The 20 SEO titles now lead with the exact appliance symptom or decision. Related links name the destination topic and service links name their booking category. Existing URLs and H1s were retained. A duplicate-content or ranking-based merge was unwarranted because each page covers a separate decision and the local audit found distinct normalized bodies.

The live redirect mismatch is a different issue. The no-slash canonical returns a redirect to a slash URL that declares the no-slash page canonical. The staged Nginx rule limits the correction to the 20 target routes. See the [master audit](jaipur-appliance-guides-master-audit.md) for release verification.
