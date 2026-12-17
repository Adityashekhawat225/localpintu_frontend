import assert from "node:assert/strict";

const requests = [];
const log = console.log;
const reports = [];
const realFetch = globalThis.fetch;
const originalArgs = process.argv;
const env = process.env;
try {
  process.env = {...env, GSC_PROPERTY:"sc-domain:localpintu.com", GSC_ACCESS_TOKEN:"fixture"};
  process.argv = [...originalArgs, "--setup", "--inspect"];
  console.log = data => reports.push(JSON.parse(data));
  globalThis.fetch = async (endpoint, options) => {
    const query = JSON.parse(options.body);
    requests.push(query);
    if (query.inspectionUrl) {
      assert.equal(endpoint,"https://searchconsole.googleapis.com/v1/urlInspection/index:inspect");
      return Response.json({inspectionResult:{indexStatusResult:{verdict:"PASS"}}});
    }
    const url = query.dimensionFilterGroups[0].filters[0].expression;
    assert.match(url,/^https:\/\/localpintu\.com\/blogs\/[a-z0-9-]+\/$/);
    assert.equal((Date.parse(query.endDate)-Date.parse(query.startDate))/86400000,27);
    const key = query.dimensions.includes("query") ? "fixture shared query" : url;
    const clicks = query.startDate === requests[0].startDate ? 12 : 8;
    return Response.json({rows:[{keys:[key],clicks,impressions:100,ctr:clicks/100,position:6}]});
  };
  await import("./monitor-jaipur-driver-search-console.mjs");
  const [report] = reports;
  assert.equal(report.articles.length,9);
  assert.equal(new Set(report.articles.map(a => a.page)).size,9);
  assert.equal(Date.parse(report.startDate)-Date.parse(report.previous.endDate),86400000);
  assert.equal(report.sharedQueries[0][1].length,9);
  assert.equal(requests.filter(q=>q.inspectionUrl).length,9);
  for (const a of report.articles) {
    assert.equal(a.delta.clicks,4);
    assert.equal(a.delta.ctr,0.04);
    assert.equal(a.inspection.verdict,"PASS");
  }
} finally {
  process.env = env;
  process.argv = originalArgs;
  globalThis.fetch = realFetch;
  console.log = log;
}
log("PASS Search Console fixture: 9 URLs, inspections, adjacent 28-day periods, deltas and overlapping queries.");
