import { API_BASE } from "../services/apiConfig";
import { serviceVisual } from "../utils/premiumAssets";
import planImages from "../data/planImages.json";

export default function ServicePlanImage({ plan, index = null, ...props }) {
  const fallback = serviceVisual({ ...plan, image: null, icon: null });
  const saved = planImages[plan._id];
  // Use the exact published artwork only while its Admin version matches.
  const localImage = saved?.version && saved.version === plan.updatedAt ? saved.src : null;
  const remote = !plan.image && plan._id
    ? `${API_BASE}/service-plans/${encodeURIComponent(plan._id)}/image?format=webp&v=${encodeURIComponent(plan.updatedAt || "")}`
    : serviceVisual(plan, index);
  const source = localImage || remote;
  return <img decoding="async" {...props} style={{ backgroundImage: localImage ? undefined : `url("${fallback}")`, backgroundSize: "cover", backgroundPosition: "center", ...props.style }} src={source} alt={props.alt ?? plan.title} onError={event => {
    const current = event.currentTarget.getAttribute("src");
    if (localImage && current === localImage) event.currentTarget.src = remote;
    else if (current !== fallback) event.currentTarget.src = fallback;
  }} />;
}
