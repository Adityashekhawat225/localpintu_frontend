export const INDEX_PUBLIC = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

// Normalize metadata only: do not redirect or change the browser's existing URL.
export const seoPathname = (pathname, knownPaths = []) => {
  const clean = pathname.replace(/\/+$/, "") || "/";
  // React Router accepts case variants of these existing routes. Keep their
  // metadata on the canonical spelling without rewriting the requested URL.
  return knownPaths.find(path => path.toLowerCase() === clean.toLowerCase()) || clean;
};

// Campaign attribution must not make an otherwise public page non-indexable.
// Category selections remain canonicalized to the existing service hub.
export function routeRobots({ isPrivate = false, isKnown = true, search = "" } = {}) {
  if (isPrivate || !isKnown) return "noindex, nofollow";
  const tracking = /^(utm_.+|gclid|dclid|gbraid|wbraid|fbclid|msclkid|gad_source|gad_campaignid)$/i;
  const hasContentParameter = [...new URLSearchParams(search).keys()].some(key => !tracking.test(key));
  return hasContentParameter ? "noindex, follow" : INDEX_PUBLIC;
}

// Public pages are served as directory indexes on production.
export function publicPageUrl(site, path) {
  const clean = seoPathname(path);
  return site.replace(/\/+$/, "") + (clean === "/" ? "/" : clean + "/");
}
