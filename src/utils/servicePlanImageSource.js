export function servicePlanImageSources(plan, saved, apiBase, fallback) {
  const localImage = saved?.version && saved.version === plan.updatedAt ? saved.src : null;
  // A cart's saved image may be a generic category photo from an older build.
  // Identified plans always resolve artwork from the Admin-managed image endpoint.
  const remote = plan._id
    ? `${apiBase}/service-plans/${encodeURIComponent(plan._id)}/image?format=webp&v=${encodeURIComponent(plan.updatedAt || "")}`
    : fallback;
  return { localImage, remote, source: localImage || remote };
}
