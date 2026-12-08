import targets from "./blogSeoTargetsNov2026.json" with { type: "json" };

export const redirectedBlogSlugs = new Set([
  ...Object.values(targets).map(target => target.oldSlug),
  "ro-installation-service-jaipur",
  "microwave-sparking-repair-jaipur",
  "electrician-near-me-jaipur",
  "best-washing-machine-repair-service-in-jaipur",
  "best-water-purifier-repair-service-in-jaipur",
]);
