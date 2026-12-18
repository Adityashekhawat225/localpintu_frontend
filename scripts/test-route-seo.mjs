import assert from "node:assert/strict";
import { routeRobots, INDEX_PUBLIC, seoPathname } from "../src/utils/routeSeoPolicy.js";
import { sitemapXml } from "./sitemap-core.mjs";
import { routeHeadHtml } from "./generate-route-heads.mjs";
assert.equal(seoPathname("/about/"), "/about");
assert.equal(seoPathname("/blogs/"), "/blogs");
assert.equal(seoPathname("/"), "/");
assert.equal(seoPathname("/ABOUT/", ["/", "/about"]), "/about");
assert.equal(seoPathname("/Unknown/Case", ["/about"]), "/Unknown/Case");
assert.equal(routeRobots({ search: "?utm_source=google&gclid=123" }), INDEX_PUBLIC);
assert.equal(routeRobots({ search: "?category=washing-machine&utm_source=google" }), "noindex, follow");
assert.equal(routeRobots({ isPrivate: true, search: "?utm_source=google" }), "noindex, nofollow");
assert.equal(routeRobots({ isKnown: false, search: "?category=ac" }), "noindex, nofollow");
assert.throws(() => sitemapXml({ services: null, blogs: [], site: "https://localpintu.com" }));
const xml = sitemapXml({ services: [{ slug: "appliance-repair" }, { slug: "disabled", isActive: false }], blogs: [{ slug: "care-guide", updatedAt: "bad date" }], site: "https://localpintu.com" });
for (const path of ["/", "/about", "/faqs", "/contact", "/applications/appliance-repair", "/applications/book-a-driver", "/applications/home-repair", "/applications/cleaning-services"]) assert.ok(xml.includes(`${path === "/" ? "https://localpintu.com/" : `https://localpintu.com${path}/`}</loc>`));
assert.ok(!xml.includes("/services/") && !xml.includes("/blogs/"));
assert.ok(!xml.includes("disabled") && !xml.includes("Invalid Date"));
const aliasXml = sitemapXml({ services: [], blogs: [
  { slug: "best-washing-machine-repair-service-in-jaipur" },
  { slug: "washing-machine-repair-in-jaipur" },
], site: "https://localpintu.com", includeBlogs: true });
assert.ok(!aliasXml.includes("best-washing-machine-repair-service-in-jaipur"));
assert.ok(aliasXml.includes("/blogs/washing-machine-repair-in-jaipur/</loc>"));
const template = '<html><head><title>Home</title><link rel="canonical" href="https://localpintu.com/"><meta name="description" content="Home"><meta property="og:title" content="Home"><script>window.dataLayer=[];</script></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>';
const result = routeHeadHtml(template, { title: 'Repair & care', description: 'Plans "for you"' }, "https://localpintu.com/applications/appliance-repair");
assert.equal((result.match(/rel="canonical"/g) || []).length, 1);
assert.equal((result.match(/<title/g) || []).length, 1);
assert.ok(result.includes("Repair &amp; care") && result.includes("&quot;for you&quot;"));
assert.equal(result.split("<body>")[1], template.split("<body>")[1]);
assert.ok(result.includes("<script>window.dataLayer=[];</script>"));
console.log("Route SEO: tracking, privacy, sitemap guards, head uniqueness and unchanged app/analytics passed.");
