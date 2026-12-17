import { publicPageUrl } from "../src/utils/routeSeoPolicy.js";
import { driverRates } from "./driver-rates.mjs";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, join } from "node:path";
import { loadEnv } from "vite";
import { PUBLIC } from "../src/data/routeSeo.js";
import { serviceGuideLinks } from "../src/data/serviceGuideLinks.js";
import { applianceBookingNote, applianceLandingPages } from "../src/data/applianceLandingPages.js";
import { INDEX_PUBLIC } from "../src/utils/routeSeoPolicy.js";
import { escapeXml } from "./sitemap-core.mjs";
import { DRIVER_CATALOGUE_IMAGE, DRIVER_CATALOGUE_IMAGE_ALT, DRIVER_CATALOGUE_PATH, driverCatalogueMeta } from "../src/data/driverCatalogueSeo.js";
import { driverGuideLinks } from "../src/data/jaipurDriverGuides.js";
import { applianceGuideLinks } from "../src/data/jaipurApplianceGuides.js";
import { businessSchema, BUSINESS_DEFAULTS } from "../src/utils/businessSeo.js";
import { serializeSchema } from "../src/utils/blogSeo.js";

function withPreview(html, body) {
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error("Missing route preview root");
  return html.replace(root, () => '<div id="root" data-route-preview><main style="max-width:680px;margin:auto;padding:24px">' + body + '</main></div>')
    .replace("</head>", "<noscript><style>#app-loader{display:none!important}</style></noscript></head>");
}

function driverCatalogueHtml(template, site, options) {
  const canonical = publicPageUrl(site, DRIVER_CATALOGUE_PATH);
  const business = businessSchema(BUSINESS_DEFAULTS, site);
  const schemas = [
    business,
    { "@context": "https://schema.org", "@type": "Service", name: "Book a Driver in Jaipur", url: canonical, description: driverCatalogueMeta.description, areaServed: { "@type": "City", name: "Jaipur" }, provider: { "@id": business["@id"] } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site },
      { "@type": "ListItem", position: 2, name: "Book a Driver", item: canonical },
    ] },
  ];
  const fallback = `<h1>Book a Driver in Jaipur for Your Own Car</h1><p>${escapeXml(driverCatalogueMeta.description)}</p>${driverRates(options)}<h2>Jaipur driver booking guides</h2><ul>${driverGuideLinks.map(([slug, title]) => `<li><a href="/blogs/${slug}/">${escapeXml(title)}</a></li>`).join("")}</ul>`;
  const image = escapeXml(site + DRIVER_CATALOGUE_IMAGE);
  const imageAlt = escapeXml(DRIVER_CATALOGUE_IMAGE_ALT);
  const social = `<meta property="og:image" content="${image}" data-rh="true"><meta property="og:image:alt" content="${imageAlt}" data-rh="true"><meta name="twitter:image" content="${image}" data-rh="true"><meta name="twitter:card" content="summary_large_image" data-rh="true">`;
  return withPreview(routeHeadHtml(template, driverCatalogueMeta, canonical)
    .replace(/<meta\b[^>]*(?:property="og:image(?::alt)?"|name="twitter:(?:image|card)")[^>]*>/gi, "")
    .replace("</head>", `${social}<script type="application/ld+json" data-rh="true">${serializeSchema(schemas)}</script></head>`), fallback);
}

export function routeHeadHtml(template, meta, canonical, robots = INDEX_PUBLIC) {
  const tag = (name, value, property = false) => `<meta ${property ? "property" : "name"}="${name}" content="${escapeXml(value)}" data-rh="true">`;
  const head = `<title data-rh="true">${escapeXml(meta.title)}</title>
<link rel="canonical" href="${escapeXml(canonical)}" data-rh="true">
${tag("description", meta.description)}${tag("robots", robots)}
${tag("og:title", meta.title, true)}${tag("og:description", meta.description, true)}${tag("og:url", canonical, true)}
${tag("twitter:title", meta.title)}${tag("twitter:description", meta.description)}`;
  return template.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/<link\b[^>]*rel="canonical"[^>]*>/gi, "")
    .replace(/<meta\b[^>]*(?:name="(?:description|robots|twitter:title|twitter:description)"|property="(?:og:title|og:description|og:url)")[^>]*>/gi, "")
    .replace("</head>", `${head}</head>`);
}

const idOf = value => String(value && typeof value === "object" ? value._id : value || "");
const safeSlug = value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value || ""));

export async function generateRouteHeads() {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const env = { ...loadEnv("production", root, "VITE_"), ...process.env };
  const site = (env.VITE_SITE_URL || "https://localpintu.com").replace(/\/$/, "");
  const api = (env.VITE_API_BASE_URL || "https://api.localpintu.com/api").replace(/\/$/, "");
  const dist = join(root, "dist");
  const template = await readFile(join(dist, "index.html"), "utf8");
  const get = async (path, key) => {
    const response = await fetch(`${api}${path}`, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`Route inventory ${path}: HTTP ${response.status}`);
    const payload = await response.json();
    if (!Array.isArray(payload[key])) throw new Error(`Route inventory ${path}: missing ${key} array`);
    return payload[key].filter(item => item.isActive !== false && item.slug);
  };
  const [services, categories, children, plans] = await Promise.all([
    get("/appliance-services", "services"),
    get("/service-categories?view=storefront", "serviceCategories"),
    get("/child-services?view=storefront", "childServices"),
    get("/service-plans?view=storefront", "servicePlans"),
  ]);
  const writeRoute = async (path, meta, canonical, robots = INDEX_PUBLIC) => {
    const segments = path.split("/").filter(Boolean);
    if (segments.some(segment => !safeSlug(segment))) throw new Error(`Unsafe generated public route: ${path}`);
    const directory = join(dist, ...segments);
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, "index.html"), routeHeadHtml(template, meta, canonical, robots));
  };

  // Materialize static public routes and the existing /applications redirect.
  for (const [path, meta] of Object.entries(PUBLIC)) {
    if (path === "/blogs") continue; // Blog snapshots are generated separately.
    const directory = path === "/" ? dist : join(dist, path.slice(1));
    await mkdir(directory, { recursive: true });
    const landing = applianceLandingPages[path];
    if (landing) {
      const canonical = publicPageUrl(site, path);
      const schema = { "@context": "https://schema.org", "@type": "Service", name: landing.heading, description: landing.description, url: canonical, areaServed: { "@type": "City", name: "Jaipur" }, provider: { "@type": "Organization", name: "LocalPintu", url: site } };
      const category = new URL(landing.booking, site).searchParams.get("category");
      const guides = applianceGuideLinks[category] || [];
      const content = `<nav aria-label="Breadcrumb"><a href="/">LocalPintu</a> / <a href="/applications/appliance-repair/">Appliance repair</a></nav><main><h1>${escapeXml(landing.heading)}</h1><p>${escapeXml(landing.description)}</p><h2>Plans and availability</h2><p>${escapeXml(applianceBookingNote)}</p><p><a class="plan-link" href="${escapeXml(landing.booking.replace("?", "/?"))}">View available plans</a></p><p><a href="${escapeXml(landing.guide)}/">${escapeXml(landing.guideLabel)}</a></p>${guides.length ? `<h2>Related appliance guides</h2><ul>${guides.filter(([slug]) => `/blogs/${slug}` !== landing.guide).map(([slug, title]) => `<li><a href="/blogs/${slug}/">${escapeXml(title)}</a></li>`).join("")}</ul>` : ""}</main>`;
      const styles = "<style>body{margin:0;background:#fff;color:#27202b;font:1rem/1.6 system-ui,sans-serif}#root{max-width:48rem;margin:auto;padding:2rem 1.25rem 4rem}nav{font-size:.9rem}h1{font-size:clamp(1.9rem,6vw,3rem);line-height:1.15}h2{font-size:1.3rem}a{color:#723817}.plan-link{display:inline-block;background:#35213f;color:white;border-radius:.4rem;padding:.65rem 1rem}</style>";
      // Direct visits can read the service page and follow links without
      // downloading the storefront bundle used by the booking selector.
      const html = routeHeadHtml(template, meta, canonical)
        // Keep the application bundle so direct visits hydrate the static SEO
        // shell into the full service-page experience.
        .replace(/\s*<link\b[^>]*rel="modulepreload"[^>]*href="\/assets\/[^"]+"[^>]*>/gi, "")
        .replace(/<div id="app-loader"[\s\S]*?(?=<div id="root"><\/div>)/, "")
        .replace("</head>", `<script type="application/ld+json" data-rh="true">${serializeSchema(schema)}</script>${styles}</head>`)
        .replace('<div id="root"></div>', `<div id="root">${content}</div>`);
      await writeFile(join(directory, "index.html"), html);
      continue;
    }
    const guides = serviceGuideLinks[path.split("/").at(-1)] || [];

    const html = routeHeadHtml(template, meta, publicPageUrl(site, path));
    const isHub = ["/", "/applications/appliance-repair"].includes(path);
    const serviceLinks = isHub ? Object.entries(applianceLandingPages).map(([url, page]) =>
      `<li><a href="${url}/">${escapeXml(page.heading)}</a></li>`) : [];
    if (path === "/") {
      for (const service of services) {
        if (safeSlug(service.slug)) serviceLinks.push(`<li><a href="/applications/${service.slug}/">${escapeXml(service.title)}</a></li>`);
      }
    }
    const directoryLinks = serviceLinks.length ? `<h2>Services in Jaipur</h2><ul>${serviceLinks.join("")}</ul>` : "";
    const guideLinks = guides.map(([slug, label]) =>
      `<li><a href="/blogs/${slug}/">${escapeXml(label)}</a></li>`).join("");
    const resources = guideLinks ? `<h2>Guides before you book</h2><ul>${guideLinks}</ul>` : "";
    const preview = ["/", "/about", "/faqs", "/contact", "/applications/cleaning-services"].includes(path) || guides.length;
    const body = `<h1>${escapeXml(meta.title.split(" | ")[0])}</h1><p>${escapeXml(meta.description)}</p>${directoryLinks}${resources}<a href="/blogs/">Browse service guides</a>`;
    await writeFile(join(directory, "index.html"), preview ? withPreview(html, body) : html);
  }

  const routeSet = new Set(["/applications"]);
  const categoriesFor = service => categories.filter(row => idOf(row.serviceId) === idOf(service._id));
  for (const service of services) {
    if (!safeSlug(service.slug)) throw new Error(`Unsafe service slug: ${service.slug}`);
    const servicePath = `/applications/${service.slug}`;
    routeSet.add(servicePath);
    if (servicePath === DRIVER_CATALOGUE_PATH) {
      const categoryIds = new Set(categoriesFor(service).map(row => idOf(row._id)));
      const childIds = new Set(children.filter(row => categoryIds.has(idOf(row.categoryId))).map(row => idOf(row._id)));
      const options = plans.filter(row => childIds.has(idOf(row.childServiceId)));
      const directory = join(dist, servicePath.slice(1));
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, "index.html"), driverCatalogueHtml(template, site, options));
    } else if (!PUBLIC[servicePath]) {
      await writeRoute(servicePath, {
        title: `${service.title} | LocalPintu Jaipur`,
        description: service.shortDescription || `Explore ${String(service.title).toLowerCase()} services from LocalPintu in Jaipur. Check your location for current availability and booking options.`,
      }, publicPageUrl(site, servicePath));
    }
    for (const category of categoriesFor(service)) {
      if (!safeSlug(category.slug)) throw new Error(`Unsafe category slug: ${category.slug}`);
      const categoryPath = `${servicePath}/${category.slug}`;
      routeSet.add(categoryPath);
      await writeRoute(categoryPath, {
        title: `${category.title} | ${service.title} | LocalPintu`,
        description: category.description || `Explore ${String(category.title).toLowerCase()} options under ${String(service.title).toLowerCase()} from LocalPintu.`,
      }, publicPageUrl(site, servicePath), "noindex, follow");
      for (const child of children.filter(row => idOf(row.categoryId) === idOf(category._id))) {
        if (!safeSlug(child.slug)) throw new Error(`Unsafe child-service slug: ${child.slug}`);
        const childPath = `${categoryPath}/${child.slug}`;
        routeSet.add(childPath);
        await writeRoute(childPath, {
          title: `${child.title} | ${service.title} | LocalPintu`,
          description: child.description || `Explore ${String(child.title).toLowerCase()} options from LocalPintu.`,
        }, publicPageUrl(site, servicePath), "noindex, follow");
        for (const plan of plans.filter(row => idOf(row.childServiceId) === idOf(child._id))) {
          if (!safeSlug(plan.slug)) throw new Error(`Unsafe service-plan slug: ${plan.slug}`);
          const planPath = `${childPath}/${plan.slug}`;
          routeSet.add(planPath);
          await writeRoute(planPath, {
            title: `${plan.title} | ${child.title} | LocalPintu`,
            description: plan.description || `Review the ${plan.title} service plan from LocalPintu.`,
          }, publicPageUrl(site, servicePath), "noindex, follow");
        }
      }
    }
  }

  // Keep fixed client routes available when Nginx stops serving index.html for
  // every miss. Parameterized booking routes remain handled by Nginx patterns.
  const clientRoutes = ["/cart", "/checkout", "/book-service", "/login", "/signup", "/change-password", "/profile", "/orders", "/technician/login", "/technician/dashboard"];
  for (const path of clientRoutes) {
    if (routeSet.has(path) || PUBLIC[path]) continue;
    routeSet.add(path);
    await writeRoute(path, { title: "LocalPintu", description: "LocalPintu customer services." }, `${site}${path}`, "noindex, nofollow");
  }
  console.log(`Route shells generated for ${routeSet.size} service, category, child, plan, and client routes.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await generateRouteHeads();
