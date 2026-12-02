import { addJaipurDriverGuides } from "../src/data/jaipurDriverGuides.js";

const { GSC_ACCESS_TOKEN: token, GSC_PROPERTY: property } = process.env;
if (!token || !property) throw new Error("Set GSC_ACCESS_TOKEN and GSC_PROPERTY before collecting Search Console data.");

const end = new Date();
end.setUTCDate(end.getUTCDate() - 3);
const start = new Date(end);
start.setUTCDate(end.getUTCDate() - 6);
const day = date => date.toISOString().slice(0, 10);
const dateRange = { startDate: day(start), endDate: day(end) };
const endpoint = "https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(property) + "/searchAnalytics/query";

async function query(page, dimensions) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({
      ...dateRange,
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
for (const { slug } of addJaipurDriverGuides([])) {
  const page = "https://localpintu.com/blogs/" + slug;
  const [totals, queries] = await Promise.all([query(page, ["page"]), query(page, ["query"])]);
  articles.push({ page, totals: totals[0] ?? null, queries });
}
console.log(JSON.stringify({ property, ...dateRange, source: "Google Search Console", articles }, null, 2));
