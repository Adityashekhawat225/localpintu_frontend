import { escapeXml } from "./sitemap-core.mjs";

export function driverRates(plans, slug = "") {
  const prices = plans.filter(p => p.isActive !== false && p.slug?.startsWith("book-a-driver-")
    && Number.isFinite(p.customerPrice) && p.customerPrice > 0 && p.title)
    .sort((a,b) => a.customerPrice - b.customerPrice);
  if (!prices.length) return "";
  const rows = prices.map(p => `<tr><th scope="row" style="text-align:left;padding:8px">${escapeXml(p.title)}</th><td style="text-align:right">₹${p.customerPrice.toLocaleString("en-IN")}</td></tr>`).join("");
  const date = new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
  const link = slug ? '<a data-blog-event="driver_rates_booking" href="/applications/book-a-driver/">Check current rates and pickup availability</a>' : "";
  return `<section><h2>Driver charges in Jaipur for your own car</h2>
<table style="width:100%;max-width:34rem"><caption>LocalPintu plans checked on ${date}</caption><tbody>${rows}</tbody></table>
<p>These rates cover a driver for your car. Confirm the current price, waiting time and any extra hours before booking. ${link}</p></section>`;
}
