import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, join } from "node:path";
import { loadEnv } from "vite";
import { PUBLIC } from "../src/data/routeSeo.js";
import { INDEX_PUBLIC } from "../src/utils/routeSeoPolicy.js";
import { escapeXml } from "./sitemap-core.mjs";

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
    await writeFile(join(directory, "index.html"), routeHeadHtml(template, meta, `${site}${path === "/" ? "" : path}`));
  }

  const routeSet = new Set(["/applications"]);
  const categoriesFor = service => categories.filter(row => idOf(row.serviceId) === idOf(service._id));
  for (const service of services) {
    if (!safeSlug(service.slug)) throw new Error(`Unsafe service slug: ${service.slug}`);
    const servicePath = `/applications/${service.slug}`;
    routeSet.add(servicePath);
    if (!PUBLIC[servicePath]) {
      await writeRoute(servicePath, {
        title: `${service.title} | LocalPintu Jaipur`,
        description: service.shortDescription || `Explore ${String(service.title).toLowerCase()} services from LocalPintu in Jaipur. Check your location for current availability and booking options.`,
      }, `${site}${servicePath}`);
    }
    for (const category of categoriesFor(service)) {
      if (!safeSlug(category.slug)) throw new Error(`Unsafe category slug: ${category.slug}`);
      const categoryPath = `${servicePath}/${category.slug}`;
      routeSet.add(categoryPath);
      await writeRoute(categoryPath, {
        title: `${category.title} | ${service.title} | LocalPintu`,
        description: category.description || `Explore ${String(category.title).toLowerCase()} options under ${String(service.title).toLowerCase()} from LocalPintu.`,
      }, `${site}${servicePath}`, "noindex, follow");
      for (const child of children.filter(row => idOf(row.categoryId) === idOf(category._id))) {
        if (!safeSlug(child.slug)) throw new Error(`Unsafe child-service slug: ${child.slug}`);
        const childPath = `${categoryPath}/${child.slug}`;
        routeSet.add(childPath);
        await writeRoute(childPath, {
          title: `${child.title} | ${service.title} | LocalPintu`,
          description: child.description || `Explore ${String(child.title).toLowerCase()} options from LocalPintu.`,
        }, `${site}${servicePath}`, "noindex, follow");
        for (const plan of plans.filter(row => idOf(row.childServiceId) === idOf(child._id))) {
          if (!safeSlug(plan.slug)) throw new Error(`Unsafe service-plan slug: ${plan.slug}`);
          const planPath = `${childPath}/${plan.slug}`;
          routeSet.add(planPath);
          await writeRoute(planPath, {
            title: `${plan.title} | ${child.title} | LocalPintu`,
            description: plan.description || `Review the ${plan.title} service plan from LocalPintu.`,
          }, `${site}${servicePath}`, "noindex, follow");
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
