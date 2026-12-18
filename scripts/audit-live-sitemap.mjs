const xml = await (await fetch("https://localpintu.com/sitemap.xml", { signal: AbortSignal.timeout(20000) })).text();
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const rows = [];
for (const url of urls) {
  try {
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });
    const body = response.status >= 300 && response.status < 400 ? "" : await response.text();
    const canonical = body.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1] || "";
    rows.push({ url, status: response.status, location: response.headers.get("location") || "", canonical, h1: (body.match(/<h1\b/gi) || []).length, title: body.match(/<title[^>]*>(.*?)<\/title>/is)?.[1] || "" });
  } catch (error) { rows.push({ url, status: 0, error: error.message }); }
}
const bad = rows.filter(row => row.status !== 200 || row.location || row.canonical !== row.url || !row.title);
console.log(JSON.stringify({ total: rows.length, bad: bad.length, rows: bad }, null, 2));
process.exitCode = bad.length ? 1 : 0;
