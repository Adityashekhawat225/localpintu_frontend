import { setupLinks } from "./setupLinks.js";

const { driver, microwave, refrigerator, geyser } = setupLinks;
const washer = setupLinks["washing-machine"];
const chimney = setupLinks["kitchen-chimney"];
const ro = setupLinks["water-purifier"];
const ac = setupLinks["ac-repair-services"];
const localDrivers = ["book-a-driver-hourly-6-hours", "book-a-driver-hourly-8-hours", "book-a-driver-hourly-10-hours", "book-a-driver-full-day-12-hours"];

// Empty arrays identify editorial topics without an equivalent booking plan.
const selections = new Map([
  [washer[0][0], ["fully-auto-washing-machine-checkup", "semi-auto-washing-machine-checkup"]],
  [refrigerator[0][0], ["refrigerator-non-inverter-refrigerator-repair-visit-charges", "refrigerator-inverter-refrigerator-repair-visit-charges", "refrigerator-side-by-side-check-up"]],
  [ro[0][0], ["water-purifier-water-purifier-repair-visit-charges"]],
  [microwave[0][0], ["microwave-microwave-repair-visit-charges"]],
  [geyser[0][0], ["geyser-geyser-repair-visit-charges"]],
  [chimney[0][0], ["chimney-checkup-wall-mounted", "chimney-checkup-island"]],
  [ac[0][0], ["ac-repair-services-split-ac-uninstallation", "ac-repair-services-split-ac-installation"]],
  ...driver.map(([slug]) => [slug, localDrivers]),
]);

export const setupPlanSlugs = slug => selections.get(slug);
export function rateSummary(slug, plans, now = new Date()) {
  const selected = selections.get(slug);
  if (!selected) return null;
  const rates = selected.flatMap(key => {
    const plan = plans?.find(p => p.slug === key && p.isActive !== false);
    if (!plan?.title || !Number.isFinite(plan.customerPrice) || plan.customerPrice <= 0) return [];
    return [plan.title + " — ₹" + plan.customerPrice.toLocaleString("en-IN")];
  });
  const date = now.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
  if (!rates.length) return {
    heading: "Request a quote for your model",
    rates, note: "Send the model number, a photo of the location and your Jaipur pincode. Ask whether the team handles this task and get a written estimate before choosing a repair or inspection plan.",
  };
  return {
    heading: "Jaipur prices checked on " + date,
    rates,
    note: selected === localDrivers
      ? "Local plans cover a driver for your own car. Ask about parking, waiting and late finishes before choosing a time slot."
      : "These are individual LocalPintu plan prices. Confirm the current rate, parts, transport and any additional work separately before booking.",
  };
}
