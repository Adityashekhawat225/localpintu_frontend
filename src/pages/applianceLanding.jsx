import { useEffect, useMemo, useState } from "react";
import { FiArrowRight, FiCheck, FiClock, FiPlus, FiShield, FiShoppingBag } from "react-icons/fi";
import { setupLinks } from "../data/setupLinks.js";
import { Link, useLocation } from "react-router-dom";
import Nav from "../layouts/nav";
import Footer from "../layouts/Footer";
import { applianceBookingNote, applianceLandingPages } from "../data/applianceLandingPages.js";
import ServicePlanImage from "../components/ServicePlanImage";
import { getApplianceServices, getChildServices, getServiceCategories, getServicePlans } from "../services/api";
import { useCart } from "../context/CartContext";
import { usePricingSettings } from "../hooks/usePricingSettings";
import { cartItemFor } from "../utils/serviceCartItem";
import { orderServicePlans } from "../utils/servicePlanOrder";
import { seoPathname } from "../utils/routeSeoPolicy.js";
import "../styles/applicationStyle/applicationStyling.css";

const relationId = (value) => typeof value === "object" && value ? value._id : value;
const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

function ApplianceLandingPlans({ categorySlug }) {
  const cart = useCart();
  const { settings } = usePricingSettings();
  const [catalog, setCatalog] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getApplianceServices(), getServiceCategories(), getChildServices(), getServicePlans()])
      .then(([services, categories, children, plans]) => active && setCatalog({ services, categories, children, plans }))
      .catch(() => active && setFailed(true));
    return () => { active = false; };
  }, []);

  const entries = useMemo(() => {
    if (!catalog) return [];
    const service = catalog.services.find((item) => item.isActive !== false && item.slug === "appliance-repair");
    const category = catalog.categories.find((item) => item.isActive !== false && item.slug === categorySlug && relationId(item.serviceId) === service?._id);
    if (!service || !category) return [];
    const children = catalog.children.filter((item) => item.isActive !== false && relationId(item.categoryId) === category._id);
    return children.flatMap((child) => orderServicePlans(catalog.plans.filter((plan) => plan.isActive !== false && relationId(plan.childServiceId) === child._id)).map((plan) => ({ service, category, child, plan })));
  }, [catalog, categorySlug]);

  if (failed) return <p className="appliance-landing-plans__status">Plans are temporarily unavailable. Please use the booking link above or try again shortly.</p>;
  if (!catalog) return <div className="appliance-landing-plans__loading" aria-label="Loading service plans"><span /><span /><span /></div>;
  if (!entries.length) return <p className="appliance-landing-plans__status">No service plans are currently available for this category.</p>;

  return <section className="appliance-landing-plans" aria-label="Available service plans">
    <header className="appliance-landing-plans__header"><div><span><FiShield /> Transparent booking</span><h2>Choose a service plan</h2><p>Select the exact AC service you need and add it directly to your cart.</p></div>{cart.count > 0 && <Link className="appliance-landing-plans__cart" to="/cart"><FiShoppingBag /> {cart.count} in cart <FiArrowRight /></Link>}</header>
    <div className="appliance-landing-plans__grid">{entries.map(({ service, category, child, plan }, index) => {
      const current = settings.pricingDisplayMode === "total_only" ? (plan.customerPrice ?? plan.offerPrice ?? plan.price) : (plan.offerPrice ?? plan.price);
      const regular = settings.pricingDisplayMode === "total_only" ? (plan.regularCustomerPrice ?? plan.price) : plan.price;
      const discounted = Number(regular) > Number(current);
      const added = cart.items.some((item) => String(item.planId) === String(plan._id));
      return <article className={`appliance-landing-plan${added ? " is-added" : ""}`} key={plan._id}>
        <ServicePlanImage plan={plan} index={index} alt={plan.title} loading={index < 4 ? "eager" : "lazy"} />
        <div className="appliance-landing-plan__body"><span className="appliance-landing-plan__category">{child.title}</span><h3>{plan.title}</h3><p>{plan.description || "Professional doorstep service with transparent pricing."}</p><div className="appliance-landing-plan__proof"><span><FiShield /> Verified professional</span><span><FiClock /> Doorstep visit</span></div><div className="appliance-landing-plan__footer"><div><strong>{money(current)}</strong>{discounted && <del>{money(regular)}</del>}</div><button type="button" onClick={() => cart.addItem(cartItemFor({ service, category, child, plan }))}>{added ? <FiCheck /> : <FiPlus />}{added ? "Added" : "Add to cart"}</button></div></div>
      </article>;
    })}</div>
  </section>;
}

export default function ApplianceLanding() {
  const { pathname } = useLocation();
  const page = applianceLandingPages[seoPathname(pathname, Object.keys(applianceLandingPages))];
  const categorySlug = new URLSearchParams(page.booking.split("?")[1] || "").get("category") || "";
  return <>
    <Nav />
    <main className="application-services-section">
      <header className="appliance-landing-hero"><span>LocalPintu appliance care</span><h1>{page.heading}</h1><p>{page.description}</p></header>
      <section className="appliance-landing-booking"><h2>Plans and availability</h2><p>{applianceBookingNote}</p><Link className="appliance-landing-booking__button" to={page.booking}>View available plans <FiArrowRight /></Link></section>
      <ApplianceLandingPlans categorySlug={categorySlug} />
      <p><Link to={page.guide}>{page.guideLabel}</Link></p>
      <ul>{setupLinks[page.booking.split("?category=")[1]]?.map(([slug, title]) => (
        <li key={slug}><Link to={`/blogs/${slug}/`}>{title}</Link></li>
      ))}</ul>
    </main>
    <Footer />
  </>;
}
