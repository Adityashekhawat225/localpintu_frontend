import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { sitemapXml } from "./sitemap-core.mjs";
import { addJaipurJournalGuides } from "../src/data/jaipurJournalGuides.js";
const root = fileURLToPath(new URL("..", import.meta.url));
const env = { ...loadEnv("production", root, "VITE_"), ...process.env };
const site = (env.VITE_SITE_URL || "https://localpintu.com").replace(/\/$/, "");
const api = (env.VITE_API_BASE_URL || "https://api.localpintu.com/api").replace(/\/$/, "");
const get = async path => {
  const response = await fetch(`${api}${path}`, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Sitemap ${path}: HTTP ${response.status}; existing sitemap retained.`);
  return response.json();
};
const [catalogue, journal] = await Promise.all([get("/appliance-services"), get("/blogs")]);
const xml = sitemapXml({ services: catalogue.services, blogs: addJaipurJournalGuides(journal.blogs), site, includeBlogs: false });
await writeFile(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`SEO sitemap: ${(xml.match(/<loc>/g) || []).length} canonical URLs generated.`);
