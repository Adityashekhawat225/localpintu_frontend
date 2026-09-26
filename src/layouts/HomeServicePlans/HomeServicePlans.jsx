import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck, FiClock, FiPlus, FiShield, FiShoppingBag, FiStar } from "react-icons/fi";
import ServicePlanImage from "../../components/ServicePlanImage";
import { useCart } from "../../context/CartContext";
import { getApplianceServices, getChildServices, getServiceCategories, getServicePlans } from "../../services/api";
import { usePricingSettings } from "../../hooks/usePricingSettings";
import { serviceVisual } from "../../utils/premiumAssets";
import "../../styles/applicationStyle/quickCartSummary.css";
import "../../styles/Home/homeServicePlans.css";

const relationId = (value) => String(typeof value === "object" && value ? value._id || "" : value || "");
const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
const servicePrice = (plan, mode) => mode === "total_only" ? (plan.customerPrice ?? plan.offerPrice ?? plan.price) : (plan.offerPrice ?? plan.price);
const regularPrice = (plan, mode) => mode === "total_only" ? (plan.regularCustomerPrice ?? plan.price) : plan.price;

function AddedToCartSummary({ items }) {
  const itemCount = items.reduce((total, item) => total + Math.max(1, Number(item.quantity || 1)), 0);
  const categoryCount = new Set(items.map((item) => item.categoryId).filter(Boolean)).size;
  if (!itemCount) return null;
  return createPortal(<aside key={`${itemCount}-${categoryCount}`} className="quick-cart-summary" aria-live="polite"><span className="quick-cart-summary__icon"><FiShoppingBag /><i>{itemCount}</i></span><div className="quick-cart-summary__copy"><strong>{itemCount} {itemCount === 1 ? "item" : "items"} added</strong><span>From {categoryCount || 1} {categoryCount === 1 ? "category" : "categories"}</span></div><Link to="/cart">View cart <FiArrowRight /></Link></aside>, document.body);
}

export default function HomeServicePlans() {
  const [catalog, setCatalog] = useState({ services: [], categories: [], children: [], plans: [] });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const cart = useCart();
  const { settings } = usePricingSettings();

  useEffect(() => {
    let alive = true;
    Promise.all([getApplianceServices(), getServiceCategories(), getChildServices(), getServicePlans()])
      .then(([services, categories, children, plans]) => {
        if (!alive) return;
        setCatalog({ services, categories, children, plans });
        setFailed(false);
      })
      .catch(() => alive && setFailed(true))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  const featured = useMemo(() => {
    const serviceById = new Map(catalog.services.filter((item) => item.isActive !== false).map((item) => [String(item._id), item]));
    const categoryById = new Map(catalog.categories.filter((item) => item.isActive !== false).map((item) => [String(item._id), item]));
    const childById = new Map(catalog.children.filter((item) => item.isActive !== false).map((item) => [String(item._id), item]));
    const entries = catalog.plans.filter((plan) => plan.isActive !== false).flatMap((plan) => {
      const child = childById.get(relationId(plan.childServiceId));
      const category = child && categoryById.get(relationId(child.categoryId));
      const service = category && serviceById.get(relationId(category.serviceId));
      return child && category && service ? [{ plan, child, category, service }] : [];
    });
    const seenChildren = new Set();
    return entries
      .sort((a, b) => String(a.category.title).localeCompare(String(b.category.title)) || String(a.child.title).localeCompare(String(b.child.title)) || Number(a.plan.offerPrice ?? a.plan.price) - Number(b.plan.offerPrice ?? b.plan.price))
      .filter(({ child }) => {
        const id = String(child._id);
        if (seenChildren.has(id)) return false;
        seenChildren.add(id);
        return true;
      })
      .slice(0, 6);
  }, [catalog]);

  const itemFor = ({ plan, child, category, service }) => ({
    serviceId: service._id,
    serviceTitle: service.title,
    categoryId: category._id,
    categoryTitle: category.title,
    childId: child._id,
    childTitle: child.title,
    planId: plan._id,
    planTitle: plan.title,
    price: plan.price,
    offerPrice: plan.offerPrice,
    platformFee: plan.platformFee ?? 5,
    customerPrice: plan.customerPrice,
    regularCustomerPrice: plan.regularCustomerPrice,
    updatedAt: plan.updatedAt,
    visitCharge: plan.visitCharge,
    image: serviceVisual(service),
    slugPath: `/applications/${service.slug}/${category.slug}/${child.slug}/${plan.slug}`,
  });

  return <><section className="home-plans" aria-labelledby="home-plans-title">
    <div className="home-plans__inner">
      <header className="home-plans__heading">
        <div><span><FiStar /> Thoughtfully priced care</span><h2 id="home-plans-title">Plans for a home that <em>runs beautifully.</em></h2><p>Clear scope, upfront pricing and trusted experts. Choose a plan and add it to your cart in one step.</p></div>
        <Link to="/#home-services" onClick={(event) => {
          const servicePicker = document.getElementById("home-services");
          if (servicePicker) {
            event.preventDefault();
            servicePicker.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }}>Explore all services <FiArrowRight /></Link>
      </header>

      {loading ? <div className="home-plans__grid" aria-label="Loading service plans">{Array.from({ length: 3 }, (_, index) => <div className="home-plan-skeleton" key={index}><i /><span /><span /></div>)}</div>
        : failed ? <div className="home-plans__empty"><FiShield /><strong>Plans are taking a moment to load.</strong><span>Please try again shortly.</span></div>
          : featured.length ? <div className="home-plans__grid">{featured.map((entry, index) => {
            const { plan, child, category, service } = entry;
            const current = servicePrice(plan, settings.pricingDisplayMode);
            const regular = regularPrice(plan, settings.pricingDisplayMode);
            const hasOffer = Number(regular) > Number(current);
            const added = cart.items.some((item) => String(item.planId) === String(plan._id));
            const detailPath = `/applications/${service.slug}/${category.slug}/${child.slug}/${plan.slug}`;
            return <article className="home-plan-card" key={plan._id} style={{ "--home-plan-index": index }}>
              <Link className="home-plan-card__visual" to={detailPath} aria-label={`View ${plan.title} details`}><ServicePlanImage plan={plan} index={index} alt={plan.title} loading={index < 3 ? "eager" : "lazy"} /><span className="home-plan-card__image-shade" /><small><FiShield /> Verified service</small>{hasOffer && <b>Save {Math.round((1 - Number(current) / Number(regular)) * 100)}%</b>}</Link>
              <div className="home-plan-card__body"><div className="home-plan-card__meta"><span>{service.title}</span><i>{category.title}</i></div><h3><Link to={detailPath}>{plan.title}</Link></h3><p>{plan.description || `${child.title} by a verified local professional.`}</p><div className="home-plan-card__proof"><span><FiCheck /> Clear pricing</span><span><FiClock /> Doorstep visit</span></div>
                <div className="home-plan-card__footer"><div><small>{settings.pricingDisplayMode === "total_only" ? "Total price" : "Plan price"}</small><strong>{money(current)}</strong>{hasOffer && <del>{money(regular)}</del>}</div><button type="button" className={added ? "is-added" : ""} onClick={() => cart.addItem(itemFor(entry))}>{added ? <FiCheck /> : <FiPlus />}{added ? "Added" : "Add to cart"}</button></div>
              </div>
            </article>;
          })}</div> : <div className="home-plans__empty"><FiShoppingBag /><strong>No service plans are available yet.</strong><span>Browse services to find the right care for your home.</span></div>}

      <div className="home-plans__trust"><span><FiShield /> Verified local professionals</span><span><FiCheck /> Transparent service scope</span><span><FiShoppingBag /> Secure checkout</span></div>
    </div>
  </section><AddedToCartSummary items={cart.items} /></>;
}
