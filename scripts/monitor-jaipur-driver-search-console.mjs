import { movingGuides } from "../src/data/jaipurMovingGuides.js";
import { addJaipurDriverGuides } from "../src/data/jaipurDriverGuides.js";

const { GSC_ACCESS_TOKEN: token, GSC_PROPERTY: property } = process.env;
if (!token || !property) throw new Error("Set GSC_ACCESS_TOKEN and GSC_PROPERTY before collecting Search Console data.");

const allNew = process.argv.includes("--setup");
const days = allNew ? 28 : 7;
const end = new Date();
end.setUTCDate(end.getUTCDate() - 3);
const start = new Date(end);
start.setUTCDate(end.getUTCDate() - days + 1);
const day = date => date.toISOString().slice(0, 10);
const dateRange = { startDate: day(start), endDate: day(end) };
const previous = {
  startDate: day(new Date(start.getTime() - days * 86400000)),
  endDate: day(new Date(start.getTime() - 86400000)),
};
const endpoint = "https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(property) + "/searchAnalytics/query";

async function query(page, dimensions, range = dateRange) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({
      ...range,
      type: "web",
      dataState: "final",
      dimensions,
      dimensionFilterGroups: [{ filters: [{ dimension: "page", operator: "equals", expression: page }] }],
      rowLimit: dimensions.includes("query") ? 250 : 1,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Search Console HTTP " + response.status + " for " + page);
  return (await response.json()).rows ?? [];
}

const articles = [];
const guides = allNew ? movingGuides : [...addJaipurDriverGuides([]), ...movingGuides.filter(g => g.category === "Driver Service")];
for (const { slug } of guides) {
  const page = "https://localpintu.com/blogs/" + slug + "/";
  const [totals, queries] = await Promise.all([query(page, ["page"]), query(page, ["query"])]);
  let inspection;
  if (process.argv.includes("--inspect")) {
    const response = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
      method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ siteUrl: property, inspectionUrl: page }), signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error("Inspection HTTP " + response.status + " for " + page);
    inspection = (await response.json()).inspectionResult?.indexStatusResult;
  }
  const prior = allNew ? (await query(page, ["page"], previous))[0] ?? null : undefined;
  const delta = prior && totals[0] ? Object.fromEntries(["clicks","impressions","ctr","position"].map(key =>
    [key, Number((totals[0][key] - prior[key]).toFixed(5))]
  )) : null;
  articles.push({ page, totals: totals[0] ?? null, queries, inspection, prior, delta });
}
// Multiple landing pages for one query are candidates for review, not proof of cannibalisation.
const byQuery = new Map();
for (const {page, queries} of articles) {
  for (const {keys: [term], clicks, impressions, ctr, position} of queries) {
    if (!byQuery.has(term)) byQuery.set(term, []);
    byQuery.get(term).push({page, clicks, impressions, ctr, position});
  }
}
const sharedQueries = [...byQuery].filter(([, rows]) => rows.length > 1);
console.log(JSON.stringify({ property, ...dateRange, previous: allNew ? previous : undefined, sharedQueries, source: "Google Search Console", articles }, null, 2));
