const xml = await (await fetch("https://localpintu.com/blog-sitemap.xml")).text();
const urls = [...xml.matchAll(/<loc>(https:\/\/localpintu\.com\/blogs\/[^<]+)<\/loc>/g)].map(match => match[1]);
const bad = [];
for (const url of urls) {
  const response = await fetch(url, { redirect: "manual" });
  const html = response.status === 200 ? await response.text() : "";
  const canonical = html.match(/rel="canonical"[^>]*href="([^"]+)/)?.[1] || "";
  if (response.status !== 200 || response.headers.get("location") || !html.includes('id="blog-snapshot-data"') || !(html.match(/<article\b/gi) || []).length || canonical !== url) {
    bad.push({ url, status: response.status, location: response.headers.get("location"), snapshot: html.includes('id="blog-snapshot-data"'), article: (html.match(/<article\b/gi) || []).length, canonical });
  }
}
console.log(JSON.stringify({ blogUrls: urls.length, bad: bad.length, rows: bad }, null, 2));
