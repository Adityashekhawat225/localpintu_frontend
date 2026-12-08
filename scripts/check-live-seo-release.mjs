import { applianceLandingPages } from "../src/data/applianceLandingPages.js";
import { localBlogSearchCopy } from "../src/data/localBlogSearchCopy.js";

const site = (process.env.SEO_SITE_URL || "https://localpintu.com").replace(/\/$/, "");
const canonicalOrigin = "https://localpintu.com";
const failures = [];
const get = async (path, redirect = "follow") => {
  const response = await fetch(site + path, { redirect, signal: AbortSignal.timeout(15000) });
  return { status: response.status, location: response.headers.get("location"), html: await response.text() };
};
const check = (passed, message) => {
  if (!passed) failures.push(message);
};
const escapeHtml = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sitemap = await get("/sitemap.xml");
check(sitemap.status === 200 && sitemap.html.includes("<urlset"), "/sitemap.xml must return XML over HTTP 200");

for (const [path, page] of Object.entries(applianceLandingPages)) {
  const response = await get(path);
  check(response.status === 200 && response.html.includes(`<h1>${escapeHtml(page.heading)}</h1>`), `${path} did not return its service page`);
  check(response.html.includes(`rel="canonical" href="${canonicalOrigin}${path}"`), `${path} has the wrong canonical`);
  check(sitemap.html.includes(`<loc>${canonicalOrigin}${path}</loc>`), `${path} is missing from the served sitemap`);
}

for (const [slug, [title]] of Object.entries(localBlogSearchCopy)) {
  const path = `/blogs/${slug}`;
  const response = await get(path);
  check(response.status === 200 && response.html.includes(`>${escapeHtml(title)}</title>`), `${path} did not return its updated title`);
}

const legacy = await get("/blog", "manual");
check(legacy.status === 301 && legacy.location && new URL(legacy.location, site).pathname.replace(/\/$/, "") === "/blogs", "/blog must redirect permanently to /blogs");
const missing = await get("/blogs/localpintu-release-check-missing-slug", "manual");
check(missing.status === 404, `Unknown blog returned HTTP ${missing.status}, expected 404`);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Live release verified: six landing pages, 25 blog titles, sitemap, journal redirect and missing-blog status.");
}
