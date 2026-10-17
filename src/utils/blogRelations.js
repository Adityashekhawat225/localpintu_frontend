const serviceForArticle = (blog) => {
  const topic = `${blog?.slug || ""} ${blog?.title || ""} ${blog?.category || ""}`.toLowerCase();
  const appliance = (category, label, text) => ({ to: `/applications/appliance-repair?category=${category}`, label, text });
  const homeRepair = (category, label, text) => ({ to: `/applications/home-repair?category=${category}`, label, text });
  if (/(washing|washer|laundry)/.test(topic)) return appliance("washing-machine", "Washing machine services", "Compare washing machine check-up, service and installation options in Jaipur.");
  if (/(refrigerator|fridge|freezer)/.test(topic)) return appliance("refrigerator", "Refrigerator services", "Explore refrigerator and deep-freezer check-up options for your home.");
  if (/(microwave|oven)/.test(topic)) return appliance("microwave", "Microwave services", "See microwave check-up and clean-up plans with transparent pricing.");
  if (/(air conditioner|\bac\b|split ac|window ac)/.test(topic)) return appliance("ac-repair-services", "AC services", "Compare AC check-up, jet service, installation and uninstallation options.");
  if (/(water purifier|\bro\b|filter)/.test(topic)) return appliance("water-purifier", "Water purifier services", "Explore RO and water-purifier check-up, service and installation options.");
  if (/(geyser|water heater)/.test(topic)) return appliance("geyser", "Geyser services", "Compare geyser check-up, service, installation and uninstallation plans.");
  if (/(chimney)/.test(topic)) return appliance("kitchen-chimney", "Kitchen chimney services", "Explore wall-mounted and island chimney cleaning options.");
  if (/(electric)/.test(topic)) return homeRepair("electrician", "Electrician services", "Find verified electrical check-up and home-repair options.");
  if (/(plumb)/.test(topic)) return homeRepair("plumber", "Plumbing services", "Explore transparent plumbing and water-care service options.");
  if (/(carpenter|furniture)/.test(topic)) return homeRepair("carpenter", "Carpenter services", "Find furniture repair and professional carpentry options.");
  if (/(paint)/.test(topic)) return homeRepair("painter", "Painting services", "Explore professional painting and wall-care options.");
  if (/(clean)/.test(topic)) return { to: "/applications", label: "Home cleaning services", text: "Browse available cleaning and home-care services in Jaipur." };
  return { to: "/applications/appliance-repair", label: "Appliance repair services", text: "Compare clear appliance-repair service options and book a doorstep visit." };
};

const topicWords = (blog) => new Set(`${blog?.slug || ""} ${blog?.title || ""}`.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 3 && !["service", "services", "repair", "jaipur", "best", "near", "localpintu"].includes(word)));
const relatedScore = (current, candidate) => {
  const currentWords = topicWords(current), candidateWords = topicWords(candidate);
  let score = candidate.category === current?.category ? 2 : 0;
  currentWords.forEach((word) => { if (candidateWords.has(word)) score += 4; });
  return score;
};

const relationId = (value) => (typeof value === "object" && value ? value._id : value);
const planTopicKeywords = (blog) => {
  const topic = `${blog?.slug || ""} ${blog?.title || ""}`.toLowerCase();
  if (/(washing|washer|laundry)/.test(topic)) return ["washing", "washer", "laundry"];
  if (/(refrigerator|fridge|freezer)/.test(topic)) return ["refrigerator", "fridge", "freezer"];
  if (/(microwave|oven)/.test(topic)) return ["microwave", "oven"];
  if (/(air conditioner|\bac\b|split ac|window ac)/.test(topic)) return ["air conditioner", "ac repair", "ac service", "split ac", "window ac"];
  if (/(water purifier|\bro\b|filter)/.test(topic)) return ["water purifier", "ro purifier", "ro service"];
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
  const keywords = planTopicKeywords(blog);
  const children = new Map(catalog.childServices.map((item) => [String(item._id), item]));
  const categories = new Map(catalog.categories.map((item) => [String(item._id), item]));
  const services = new Map(catalog.services.map((item) => [String(item._id), item]));
  return catalog.plans.filter((plan) => plan.isActive !== false).map((plan) => {
    const child = children.get(String(relationId(plan.childServiceId)));
    const category = categories.get(String(relationId(child?.categoryId)));
    const service = services.get(String(relationId(category?.serviceId)));
    if (!child || !category || !service || child.isActive === false || category.isActive === false || service.isActive === false) return null;
    const searchable = `${plan.title || ""} ${plan.slug || ""} ${plan.description || ""} ${child.title || ""} ${child.slug || ""} ${category.title || ""} ${category.slug || ""} ${service.title || ""} ${service.slug || ""}`.toLowerCase().replace(/[-_]+/g, " ");
    const score = keywords.reduce((total, keyword) => total + (searchable.includes(keyword) ? 1 : 0), 0);
    return score ? { plan, child, category, service, score } : null;
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 3);
};


export { serviceForArticle, relatedScore, relatedPlansForBlog };
