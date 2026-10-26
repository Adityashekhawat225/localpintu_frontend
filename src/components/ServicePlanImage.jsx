import { API_BASE } from "../services/apiConfig";
import { serviceVisual } from "../utils/premiumAssets";
import planImages from "../data/planImages.json";
import { servicePlanImageSources } from "../utils/servicePlanImageSource";

export default function ServicePlanImage({ plan, index = null, ...props }) {
  const fallback = serviceVisual({ ...plan, image: null, icon: null });
  const saved = planImages[plan._id];
  const { localImage, remote, source } = servicePlanImageSources(plan, saved, API_BASE, serviceVisual(plan, index));
  return <img decoding="async" {...props} style={{ backgroundImage: localImage ? undefined : `url("${fallback}")`, backgroundSize: "cover", backgroundPosition: "center", ...props.style }} src={source} alt={props.alt ?? plan.title} onError={event => {
    const current = event.currentTarget.getAttribute("src");
    if (localImage && current === localImage) event.currentTarget.src = remote;
    else if (current !== fallback) event.currentTarget.src = fallback;
  }} />;
}
