import { setupLinks } from "../data/setupLinks.js";
import { setupPlanSlugs } from "../data/setupPlans.js";
import { redirectedBlogSlugs } from "../data/blogRedirects.js";
import { applianceLandingPages } from "../data/applianceLandingPages.js";

const serviceForArticle = (blog) => {
  const topic = `${blog?.slug || ""} ${blog?.title || ""} ${blog?.category || ""}`.toLowerCase();
  if (blog?.category === "Driver Service") return { to: "/applications/book-a-driver", label: "Book a driver in Jaipur", text: "Compare hourly, full-day and outstation driver plans for your own car." };
  const appliance = (category, label, text) => ({ to: `/applications/appliance-repair?category=${category}`, label, text });
  const homeRepair = (category, label, text) => ({ to: `/applications/home-repair?category=${category}`, label, text });
  if (blog?.slug === "washing-machine-repair-in-jaipur") {
    const to = "/services/washing-machine-repair-jaipur";
    const { heading, description } = applianceLandingPages[to];
    return { to, label: heading, text: description, bookingHeading: heading };
  }
  if (/(washing|washer|laundry)/.test(topic)) return appliance("washing-machine", "Washing machine services", "Compare washing machine check-up, service and installation options in Jaipur.");
  if (/(refrigerator|fridge|freezer)/.test(topic)) return appliance("refrigerator", "Refrigerator services", "Explore refrigerator and deep-freezer check-up options for your home.");
  if (/(microwave|oven)/.test(topic)) return appliance("microwave", "Microwave services", "See microwave check-up and clean-up plans with transparent pricing.");
  if (/(air conditioner|\bac\b|split ac|window ac)/.test(topic)) return appliance("ac-repair-services", "AC services", "Compare AC check-up, jet service, installation and uninstallation options.");
  if (/(water purifier|\bro\b)/.test(topic) || (/filter/.test(topic) && !/chimney/.test(topic))) return appliance("water-purifier", "Water purifier services", "Explore RO and water-purifier check-up, service and installation options.");
  if (/(geyser|water heater)/.test(topic)) return appliance("geyser", "Geyser services", "Compare geyser check-up, service, installation and uninstallation plans.");
  if (/(chimney)/.test(topic)) return appliance("kitchen-chimney", "Kitchen chimney services", "Explore wall-mounted and island chimney cleaning options.");
  if (/(electric)/.test(topic)) return homeRepair("electrician", "Electrician services", "Find verified electrical check-up and home-repair options.");
  if (/(plumb)/.test(topic)) return homeRepair("plumber", "Plumbing services", "Explore transparent plumbing and water-care service options.");
  if (/(carpenter|furniture)/.test(topic)) return homeRepair("carpenter", "Carpenter services", "Find furniture repair and professional carpentry options.");
  if (/(paint)/.test(topic)) return homeRepair("painter", "Painting services", "Explore professional painting and wall-care options.");
  if (/(clean)/.test(topic)) return { to: "/applications/cleaning-services", label: "Home cleaning services", text: "Browse available cleaning and home-care services in Jaipur." };
  return { to: "/applications/appliance-repair", label: "Appliance repair services", text: "Compare clear appliance-repair service options and book a doorstep visit." };
};

const topicWords = (blog) => new Set(`${blog?.slug || ""} ${blog?.title || ""}`.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 3 && !["service", "services", "repair", "jaipur", "best", "near", "localpintu"].includes(word)));
const relatedScore = (current, candidate) => {
  const currentWords = topicWords(current), candidateWords = topicWords(candidate);
  let score = candidate.category === current?.category ? 2 : 0;
  currentWords.forEach((word) => { if (candidateWords.has(word)) score += 4; });
  return score;
};

const priorityRelatedSlugs = {
  "geyser-service-in-jaipur": ["geyser-not-heating-water-safe-checks-jaipur", "geyser-installation-in-jaipur", "geyser-repair-service-in-khatipura-jaipur"],
  "water-purifier-installation-near-me": ["ro-installation", "ro-uninstallation-near-me", "ro-repair-in-jaipur"],
  "microwave-repair-near-me-jaipur": ["microwave-not-heating-safe-checks-jaipur", "microwave-oven-repair-service-in-jaipur", "microwave-repair-and-service-in-vaishali-nagar-jaipur"],
  "refrigerator-repair-near-me": ["refrigerator-not-cooling-guide-jaipur", "double-door-refrigerator-repair-near-me", "fridge-cooling-repair-service"],
  "electrician-near-me-jaipur": ["electrician-service-in-jaipur", "geyser-not-heating-water-safe-checks-jaipur"],
  "geyser-installation-in-jaipur": ["geyser-not-heating-water-safe-checks-jaipur", "geyser-service-in-jaipur", "geyser-installation-in-mansarovar"],
  "ro-repair-in-jaipur": ["ro-filter-replacement-service", "ro-service-near-me-jaipur", "ro-installation"],
  "fridge-repair-in-jaipur": ["refrigerator-not-cooling-guide-jaipur", "double-door-refrigerator-repair-near-me", "fridge-cooling-repair-service"],
  "washing-machine-repair-near-me": ["washing-machine-repair-in-jaipur", "washing-machine-service-in-jaipur", "washing-machine-repair-in-jaipur"],
  "ac-repair-near-me-jaipur": ["ac-not-cooling-safe-checks-jaipur", "ac-service-in-jaipur", "window-ac-repair-service-in-jaipur"],
  "carpenter-service-in-jaipur": ["furniture-repair-and-service-in-jaipur", "top-carpenter-services-in-jaipur"],
  "ro-uninstallation-near-me": ["ro-installation", "water-purifier-installation-near-me", "ro-repair-in-jaipur"],
  "geyser-installation-in-mansarovar": ["geyser-installation-in-jaipur", "geyser-not-heating-water-safe-checks-jaipur", "geyser-service-in-jaipur"],
  "window-ac-uninstallation-jaipur": ["window-ac-repair-service-in-jaipur", "ac-service-in-jaipur", "ac-repair-near-me-jaipur"],
  "double-door-refrigerator-repair-near-me": ["refrigerator-not-cooling-guide-jaipur", "refrigerator-repair-near-me", "fridge-cooling-repair-service"],
  "ac-service-in-jaipur": ["ac-repair-near-me-jaipur", "ac-jet-service-near-me-jaipur", "ac-not-cooling-safe-checks-jaipur"],
  "washing-machine-service-in-jaipur": ["washing-machine-maintenance-guide-jaipur", "washing-machine-repair-in-jaipur", "washing-machine-service-near-you-jaipur-checklist"],
  "washing-machine-repair-in-jaipur": ["washing-machine-service-in-jaipur", "washing-machine-repair-in-mansarovar-jaipur-stuck-on-drain", "washing-machine-repair-in-vaishali-nagar-jaipur-spin-vibration"],
  "washing-machine-repair-vaishali-nagar": ["washing-machine-repair-near-me", "washing-machine-maintenance-guide-jaipur", "washing-machine-service-in-jaipur"],
  "ro-service-near-me-jaipur": ["ro-installation", "ro-repair-in-jaipur", "ro-filter-replacement-service"],
};

// Connect each new pair with established guides for the same service.
const setupPillars = {
  "washing-machine": ["washing-machine-installation-jaipur-checklist", "washing-machine-service-in-jaipur"],
  refrigerator: ["refrigerator-repair-near-me", "fridge-repair-in-jaipur"],
  "water-purifier": ["ro-repair-in-jaipur", "ro-service-near-me-jaipur"],
  microwave: ["microwave-oven-repair-jaipur-turntable-stopped", "microwave-repair-near-me-jaipur"],
  geyser: ["geyser-service-in-jaipur", "geyser-not-heating-water-safe-checks-jaipur"],
  "kitchen-chimney": ["kitchen-chimney-low-suction-jaipur", "kitchen-chimney-cleaning-service-jaipur"],
  "ac-repair-services": ["ac-service-in-jaipur", "ac-repair-near-me-jaipur"],
  driver: ["hourly-driver-hire-in-jaipur", "driver-service-in-jaipur"],
};
for (const [category, pair] of Object.entries(setupLinks)) {
  const pillars = setupPillars[category];
  pair.forEach(([slug], index) => {
    priorityRelatedSlugs[slug] = [...pair.map(([id]) => id).filter(id => id !== slug), ...pillars];
    const parent = pillars[index];
    priorityRelatedSlugs[parent] = [slug, ...(priorityRelatedSlugs[parent] || [])];
  });
}

const relatedSymptomPairs = [
  ["washing-machine-repair-in-mansarovar-jaipur-stuck-on-drain", "washing-machine-repair-jaipur-water-left-in-drum"],
  ["fridge-repair-in-mansarovar-jaipur-freezer-cold-fridge-warm", "refrigerator-repair-jaipur-uneven-compartment-cooling"],
  ["fridge-repair-in-vaishali-nagar-jaipur-door-seal-gap", "fridge-repair-jaipur-door-not-sealing"],
  ["fridge-repair-in-raja-park-jaipur-clicking-and-warming", "lg-refrigerator-repair-jaipur-clicking-noise"],
  ["geyser-repair-in-raja-park-jaipur-runs-out-of-hot-water", "geyser-service-jaipur-hot-water-runs-out"],
  ["microwave-repair-in-vaishali-nagar-jaipur-turntable-not-turning", "microwave-oven-repair-jaipur-turntable-stopped"],
  ["microwave-repair-in-malviya-nagar-jaipur-display-on-no-heat", "microwave-not-heating-safe-checks-jaipur"],
  ["ro-service-in-malviya-nagar-jaipur-filter-change-aftercare", "ro-service-jaipur-filter-service-record"],
  ["ro-service-in-mansarovar-jaipur-slow-tank-refill", "ro-repair-jaipur-low-tap-flow"],
];
const symptomRelatedSlugs = new Map(relatedSymptomPairs.flatMap(([local, guide]) => [[local, guide], [guide, local]]));

const relatedBlogsForArticle = (current, allCandidates) => {
  const candidates = allCandidates.filter(item => item.slug && item.slug !== current?.slug && item.isActive !== false && !redirectedBlogSlugs.has(item.slug));
  const curated = [symptomRelatedSlugs.get(current?.slug), ...(priorityRelatedSlugs[current?.slug] || [])].filter(Boolean);
  if (!curated.length) return candidates
    .filter(item => relatedScore(current, item) > 2)
    .sort((a, b) => relatedScore(current, b) - relatedScore(current, a))
    .slice(0, 3);
  const bySlug = new Map(candidates.map((item) => [item.slug, item]));
  const selected = curated.map((slug) => bySlug.get(slug)).filter(Boolean);
  if (selected.length < 3) {
    for (const candidate of candidates.slice().sort((a, b) => relatedScore(current, b) - relatedScore(current, a))) {
      if (relatedScore(current, candidate) > 2 && !selected.some(item => item.slug === candidate.slug)) selected.push(candidate);
      if (selected.length >= 3) break;
    }
  }
  return selected.slice(0, 3);
};

const relationId = (value) => (typeof value === "object" && value ? value._id : value);
const planTopicKeywords = (blog) => {
  const topic = `${blog?.slug || ""} ${blog?.title || ""}`.toLowerCase();
  if (/(washing|washer|laundry)/.test(topic)) return ["washing", "washer", "laundry"];
  if (/(refrigerator|fridge|freezer)/.test(topic)) return ["refrigerator", "fridge", "freezer"];
  if (/(microwave|oven)/.test(topic)) return ["microwave", "oven"];
  if (/(air conditioner|\bac\b|split ac|window ac)/.test(topic)) return ["air conditioner", "ac repair", "ac service", "split ac", "window ac"];
  if (/(water purifier|\bro\b)/.test(topic) || (/filter/.test(topic) && !/chimney/.test(topic))) return ["water purifier", "ro purifier", "ro service"];
  if (/(geyser|water heater)/.test(topic)) return ["geyser", "water heater"];
  if (/(chimney)/.test(topic)) return ["chimney"];
  if (/(electric)/.test(topic)) return ["electrician", "electric"];
  if (/(plumb)/.test(topic)) return ["plumber", "plumb"];
  if (/(carpenter|furniture)/.test(topic)) return ["carpenter", "furniture"];
  if (/(paint)/.test(topic)) return ["painting", "painter"];
  if (/(clean)/.test(topic)) return ["cleaning", "clean"];
  if (/\bamc\b|appliance/.test(topic)) return ["appliance repair"];
  return [...topicWords(blog)];
};

const relatedPlansForBlog = (blog, catalog) => {
  if (!blog || !catalog) return [];
  const selected = setupPlanSlugs(blog.slug);
  const keywords = planTopicKeywords(blog);
  const children = new Map(catalog.childServices.map((item) => [String(item._id), item]));
  const categories = new Map(catalog.categories.map((item) => [String(item._id), item]));
  const services = new Map(catalog.services.map((item) => [String(item._id), item]));
  return catalog.plans.filter((plan) => plan.isActive !== false).map((plan) => {
    const child = children.get(String(relationId(plan.childServiceId)));
    const category = categories.get(String(relationId(child?.categoryId)));
    const service = services.get(String(relationId(category?.serviceId)));
    if (!child || !category || !service || child.isActive === false || category.isActive === false || service.isActive === false) return null;
    if (selected) {
      const position = selected.indexOf(plan.slug);
      return position === -1 ? null : { plan, child, category, service, score: selected.length - position };
    }
    const searchable = `${plan.title || ""} ${plan.slug || ""} ${plan.description || ""} ${child.title || ""} ${child.slug || ""} ${category.title || ""} ${category.slug || ""} ${service.title || ""} ${service.slug || ""}`.toLowerCase().replace(/[-_]+/g, " ");
    const score = keywords.reduce((total, keyword) => total + (searchable.includes(keyword) ? 1 : 0), 0);
    return score ? { plan, child, category, service, score } : null;
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 3);
};


export { serviceForArticle, relatedScore, relatedBlogsForArticle, relatedPlansForBlog };
