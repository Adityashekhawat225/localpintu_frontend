import { rateSummary } from "../data/setupPlans.js";
import "../styles/luxurySystem.css";
import { blogPublishDate, blogReadingTime, blogVisual, blogVisualSrcSet } from "../utils/premiumAssets";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Link, useParams } from "react-router-dom";
import BlogContent from "../components/BlogContent";
import { blogBlocks, blogContentWithoutFaq, readBlogSnapshot } from "../utils/blogContent";
import BlogSeo from "../components/BlogSeo";
import curatedBlogImages from "../data/blogImages.json";
import { JAIPUR_APPLIANCE_COVER_SIZES, hasJaipurApplianceCover, jaipurApplianceEditorial, blogCoverAlt, articleFaqsForBlog, articleParagraphs, buildBlogSeo } from "../utils/blogSeo";
import { FiArrowRight, FiBookOpen, FiCalendar, FiCheck, FiClock, FiGrid, FiMinus, FiPhoneCall, FiPlus, FiShield, FiShoppingBag, FiTool } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Nav from "../layouts/nav";
import Footer from "../layouts/Footer";
import ServicePlanImage from "../components/ServicePlanImage";
import { getApplianceServices, getBlogBySlug, getBlogs, getChildServices, getServiceCategories, getServicePlans } from "../services/api";
import { usePricingSettings } from "../hooks/usePricingSettings";
import "../styles/Allblogs/AllBlogs.css";
import "../styles/roInstallationSeo.css";

import { serviceForArticle, relatedBlogsForArticle, relatedPlansForBlog } from "../utils/blogRelations";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useCart } from "../context/CartContext";
import { cartItemFor } from "../utils/serviceCartItem";
const money = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

function restoreBlogCover(event, fallback) {
  const image = event.currentTarget;
  if (image.getAttribute("src") === fallback) return;
  image.removeAttribute("srcset");
  image.src = fallback;
}

const mobilePlanQuery = "(max-width: 680px)";
const getMobilePlanPlacement = () => window.matchMedia(mobilePlanQuery).matches;

function subscribeToMobilePlanPlacement(onChange) {
  const query = window.matchMedia(mobilePlanQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const BlogDetails = ({ blogSlug }) => {
  const showPlansByTitle = useSyncExternalStore(subscribeToMobilePlanPlacement, getMobilePlanPlacement, () => false);
  const site = useSiteSettings();
  const cart = useCart();
  const [catalogState, setCatalogState] = useState("loading");
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const { settings: pricingSettings } = usePricingSettings();
  const [snapshot] = useState(() => readBlogSnapshot(blogSlug));
  const [blog, setBlog] = useState(snapshot?.blog || null);
  const [blogs, setBlogs] = useState([]);
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(!snapshot?.blog);
  const [error, setError] = useState("");
  const isRoInstallation = blog?.slug === "ro-installation";
  const isDriverGuide = blog?.category === "Driver Service";
  const isTrackedSeoBlog = Boolean(blog);
  const coverFallback = curatedBlogImages[blog?.slug];
  const isJaipurBatchCover = coverFallback?.startsWith("/media/blogs/jaipur-");
  const bookInstallationUrl = "/applications/appliance-repair?category=water-purifier&child=water-purifier-installation-and-uninstallation";

  useEffect(() => {
    let alive = true;
    const initial = snapshot?.blog?.slug === blogSlug ? snapshot.blog : null;
    getBlogBySlug(blogSlug)
      .then((next) => { if (alive) setBlog(next); })
      .catch((requestError) => { if (alive) { if (requestError.status === 404) setBlog(null); else if (!initial) setError("Unable to load this blog right now."); } })
      .finally(() => { if (alive) setLoading(false); });
    // Optional recommendations must not delay the article or its metadata.
    getBlogs().then((items) => { if (alive) setBlogs(items); }).catch(() => {});
    return () => { alive = false; };
  }, [blogSlug, snapshot]);

  useEffect(() => {
    let alive = true;
    Promise.all([getApplianceServices(), getServiceCategories(), getChildServices(), getServicePlans()])
      .then(([services, categories, childServices, plans]) => { if (alive) { setCatalog({ services, categories, childServices, plans }); setCatalogState("ready"); } })
      .catch(() => { if (alive) setCatalogState("error"); });
    return () => { alive = false; };
  }, [catalogAttempt]);

  useEffect(() => {
    if (isTrackedSeoBlog && typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "view_blog_article", { blog_slug: blog.slug, blog_title: blog.title });
    }
  }, [isTrackedSeoBlog, blog?.slug, blog?.title]);

  const sections = blogBlocks(blogContentWithoutFaq(blog?.content)).filter(block => block.type === "heading");
  const paragraphs = useMemo(() => articleParagraphs(blog), [blog]);
  const related = useMemo(() => relatedBlogsForArticle(blog, blogs), [blogs, blog]);
  const takeaways = paragraphs.slice(0, 3).map((text) => text.length > 105 ? `${text.slice(0, 102)}â€¦` : text);
  const hasUncroppedCover = hasJaipurApplianceCover(blog?.slug);
  const coverSizes = hasUncroppedCover ? JAIPUR_APPLIANCE_COVER_SIZES
    : isTrackedSeoBlog ? "(max-width: 680px) calc(100vw - 30px), (max-width: 1200px) 92vw, 1200px" : undefined;
  const seo = blog ? buildBlogSeo(blog, blogVisual(blog), undefined, blogVisualSrcSet(blog), coverSizes) : null;
  const orderedBlogs = useMemo(() => [...blogs].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)), [blogs]);
  const articleIndex = orderedBlogs.findIndex((item) => item.slug === blogSlug);
  const previousArticle = articleIndex >= 0 ? orderedBlogs[articleIndex + 1] : null;
  const nextArticle = articleIndex > 0 ? orderedBlogs[articleIndex - 1] : null;
  const relatedService = useMemo(() => serviceForArticle(blog), [blog]);
  const estimate = rateSummary(blog?.slug, catalog?.plans);
  const editorial = jaipurApplianceEditorial(blog?.slug, relatedService.label);
  const relatedPlans = useMemo(() => relatedPlansForBlog(blog, catalog), [blog, catalog]);
  const articleFaqs = blog ? articleFaqsForBlog(blog) : [];

  const planSlot = (
    <div className="blog-related-plan-slot">
      {catalogState === "loading" && <p role="status">Loading related service plansâ€¦</p>}
      {catalogState === "error" && <p>Plans could not load. <button type="button" onClick={() => { setCatalogState("loading"); setCatalogAttempt(value => value + 1); }}>Try again</button></p>}
      {catalogState === "ready" && !relatedPlans.length && <p><Link to={relatedService.to}>View available services for this guide</Link></p>}
      {relatedPlans.length > 0 && (
        <section className="blog-related-plans" aria-labelledby="related-plans-title">
          <h2 id="related-plans-title">Related service plans</h2>
          {relatedPlans.map((recommendation, index) => {
            const { plan, child } = recommendation;
            const item = cartItemFor(recommendation);
            const cartItem = cart.items.find(({ planId }) => planId === item.planId);
            const quantity = cartItem ? Math.max(1, Number(cartItem.quantity || 1)) : 0;
            const price = pricingSettings.pricingDisplayMode === "total_only"
              ? (plan.customerPrice ?? plan.offerPrice ?? plan.price)
              : (plan.offerPrice ?? plan.price);

            return (
              <article className="blog-related-plan-card" key={item.planId}>
                <Link className="blog-related-plan" to={item.slugPath}>
                  <ServicePlanImage plan={plan} index={index} alt="" loading="lazy" />
                  <div><small>{child.title}</small><strong>{plan.title}</strong><b>{money(price)}</b></div>
                  <FiArrowRight aria-hidden="true" />
                </Link>
                {quantity > 0 ? (
                  <div className="blog-related-plan-controls">
                    <div className="blog-related-plan-quantity" role="group" aria-label={`${plan.title} quantity`}>
                      <button type="button" aria-label={`Decrease quantity for ${plan.title}`} onClick={() => cart.updateItemQuantity(item.planId, quantity - 1)}>
                        <FiMinus aria-hidden="true" />
                      </button>
                      <output aria-label={`${plan.title} quantity`}>{quantity}</output>
                      <button type="button" aria-label={`Increase quantity for ${plan.title}`} onClick={() => cart.updateItemQuantity(item.planId, quantity + 1)}>
                        <FiPlus aria-hidden="true" />
                      </button>
                    </div>
                    <Link className="blog-related-plan-view-cart" to="/cart" aria-label={`View cart with ${plan.title}`}>View cart</Link>
                  </div>
                ) : (
                  <button className="blog-related-plan-action" type="button" aria-label={`Add to cart: ${plan.title}`} onClick={() => cart.addItem(item)}>
                    <FiShoppingBag aria-hidden="true" /> Add to cart
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );

  return (
    <>
      <BlogSeo seo={seo} missing={!loading && !error && !blog} error={error} />
      <Nav />
      <main className="blog-detail-page">
        {loading && <div className="blog-detail-state"><FiBookOpen /><p>Preparing your expert guide...</p></div>}
        {!loading && error && <div className="blog-detail-state blog-detail-state--error"><p>{error}</p></div>}
        {!loading && !error && !blog && <div className="blog-detail-state blog-detail-state--error"><p>This blog was not found.</p><Link to="/blogs">Browse all guides</Link></div>}
        {!loading && !error && blog && <>

          <article className="blog-detail-article">
            <header className="blog-detail-header">
              <nav aria-label="Breadcrumb"><Link to="/">Home</Link> / <Link className="blog-detail-back" to="/blogs">Journal</Link> / <span>{blog.title}</span></nav>
              <span className="blog-detail-category">{blog.category || "Home care"}</span>
              <h1>{blog.title}</h1>
              {showPlansByTitle && planSlot}
              <p>{blog.excerpt}</p>
              <div className="blog-detail-meta"><span><FiCalendar /> <time dateTime={seo.published}>{blogPublishDate(blog)}</time></span><span><FiClock /> {seo.minutes} min read</span>{seo.modified && seo.modified !== seo.published && <span>Updated <time dateTime={seo.modified}>{blogPublishDate({ createdAt: seo.modified })}</time></span>}<span><FiShield /> By <Link to="/about">{seo.author.name}</Link></span></div>
              {isTrackedSeoBlog && <p className="blog-detail-author-bio"><strong>About the author:</strong> {editorial?.bio || "LocalPintu Editorial Team prepares Jaipur home-service booking guides using published service scope, product instructions and cited references where included."} <Link to="/about">About LocalPintu</Link>.</p>}
              <div className="blog-detail-assurance"><span><strong>Local insight</strong><small>Jaipur home-care guidance</small></span><span><strong>Diagnosis first</strong><small>Cause before replacement</small></span><span><strong>Safer decisions</strong><small>Repair and maintenance guidance</small></span></div>
            </header>

            <figure className={hasUncroppedCover ? "blog-detail-cover jaipur-appliance-cover" : "blog-detail-cover"}><img key={blog.slug} src={blogVisual(blog)} srcSet={blogVisualSrcSet(blog)} sizes={coverSizes} onError={isJaipurBatchCover ? (event) => restoreBlogCover(event, coverFallback) : undefined} alt={blogCoverAlt(blog)} title={blog.title} fetchPriority="high" loading="eager" decoding="async" width={1200} height={estimate ? 675 : 750} /><figcaption><FiTool /> {blog.title} — practical advice from LocalPintu Editorial Team</figcaption></figure>

            <div className="blog-detail-layout">
              <aside className="blog-detail-aside">
                <div className="blog-detail-toc"><small>In this guide</small><a href="#overview">Overview</a>{sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.text}</a>)}{!sections.length && paragraphs.length > 2 && <a href="#expert-notes">Expert notes</a>}<a href="#next-step">Next step</a></div>
                <div className="blog-detail-help"><FiShield /><strong>Need professional help?</strong><p>Choose a verified expert and convenient doorstep slot.</p><Link to={relatedService.to}>{relatedService.label} <FiArrowRight /></Link></div>
                {!showPlansByTitle && planSlot}
              </aside>

              <div className="blog-detail-body">
                {estimate && catalog && <section aria-label="Service estimate">
                  <h2>{estimate.heading}</h2>
                  {estimate.rates.length > 0 && <ul>{estimate.rates.map(rate => <li key={rate}>{rate}</li>)}</ul>}
                  <p>{estimate.note}</p>
                  <Link to={relatedService.to} onClick={() => window.gtag?.("event", "book_service_click", { blog_slug: blog.slug, placement: "estimate" })}>
                    {isDriverGuide ? "Check driver availability" : "Check plans for your pincode"}
                  </Link>
                </section>}
                {sections.length ? <section id="overview"><BlogContent content={blogContentWithoutFaq(blog.content)} /></section> : <>
                <section id="overview"><span className="blog-detail-section-label">01 Â· Overview</span>{paragraphs.slice(0, 2).map((paragraph, index) => index === 0 ? <p className="blog-detail-lead" key={paragraph}>{paragraph}</p> : <p key={paragraph}>{paragraph}</p>)}</section>

                {takeaways.length > 0 && <div className="blog-detail-takeaways"><div><FiCheck /><span><small>Quick reference</small><strong>What to remember</strong></span></div><ul>{takeaways.map((item) => <li key={item}><FiCheck /> {item}</li>)}</ul></div>}

                {paragraphs.length > 2 && <section id="expert-notes"><span className="blog-detail-section-label">02 Â· Expert notes</span><h2>Small checks that make a meaningful difference</h2>{paragraphs.slice(2, 5).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>}

                {paragraphs.length > 5 && <section><h2>More practical guidance</h2>{paragraphs.slice(5).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>}

                </>}

                                <section className="blog-detail-faq" aria-labelledby="article-faq-title"><span className="blog-detail-section-label">Common questions</span><h2 id="article-faq-title">Questions homeowners also ask</h2>{articleFaqs.map((item)=><details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</section>

                <section className={`blog-detail-cta${isRoInstallation ? " blog-detail-cta--ro-installation" : ""}`} id="next-step"><span><FiTool /></span><div><small>LocalPintu professional care</small><h2>{isRoInstallation ? "Book RO installation in Jaipur" : isDriverGuide || estimate || relatedService.bookingHeading ? relatedService.label : `Book help for ${blog.title}`}</h2><p>Check service availability for your pincode and confirm the visit scope before booking.</p></div><div className="blog-detail-cta__actions"><Link to={isRoInstallation ? bookInstallationUrl : relatedService.to} onClick={() => { if (typeof window.gtag === "function") window.gtag("event", "book_service_click", { blog_slug: blog.slug }); }}>{editorial?.bookingLabel || (isDriverGuide ? "Check driver availability" : estimate ? "Check service options" : "Book Service")} <FiArrowRight /></Link><a href={`https://wa.me/917023320977?text=Hi%20LocalPintu%2C%20I%20want%20to%20book%20service%20for%20${encodeURIComponent(blog.title)}`} target="_blank" rel="noopener noreferrer" onClick={() => { if (typeof window.gtag === "function") window.gtag("event", "whatsapp_click", { blog_slug: blog.slug }); }}>WhatsApp us</a></div></section>
                <section className="blog-detail-service-link" aria-label="Related LocalPintu service"><span className="blog-detail-section-label">Related Jaipur service</span><h2>{isDriverGuide ? "Compare Jaipur driver plans" : "Need help with this at home?"}</h2><p>{relatedService.text}</p><Link to={relatedService.to}>{relatedService.label} <FiArrowRight /></Link></section>
                <section aria-label="Further reading"><h2>{isDriverGuide ? "More Jaipur driver guides" : "More help for your home"}</h2><p>For booking advice in Jaipur, call <a href={site.phoneHref}>{site.phoneDisplay}</a>. Compare <Link to={relatedService.to}>{relatedService.label.toLowerCase()}</Link> before choosing a visit.</p>{related.map(item => <p key={item.slug}>Read our guide: <Link to={`/blogs/${item.slug}`}>{item.title}</Link>.</p>)}</section>
                <nav className="blog-detail-internal-links" aria-label="Useful LocalPintu links"><strong>Useful LocalPintu links</strong><Link to={relatedService.to}>{relatedService.label}</Link><Link to="/applications">Browse all home services</Link><Link to="/contact">Contact LocalPintu support</Link></nav>
              </div>
            </div>
          </article>

          <nav className="blog-floating-contact" aria-label="Contact LocalPintu">
            <a className="blog-floating-contact__button blog-floating-contact__button--whatsapp" href={`https://wa.me/917023320977?text=${encodeURIComponent(`Hi LocalPintu, I need help with ${blog.title}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with LocalPintu on WhatsApp" title="Chat on WhatsApp" onClick={() => { if (typeof window.gtag === "function") window.gtag("event", "whatsapp_click", { blog_slug: blog.slug, source: "floating_contact" }); }}>
              <FaWhatsapp aria-hidden="true" /><span className="blog-floating-contact__label">WhatsApp</span>
            </a>
            <a className="blog-floating-contact__button blog-floating-contact__button--call" href={site.phoneHref} aria-label={`Call LocalPintu at ${site.phoneDisplay}`} title={`Call ${site.phoneDisplay}`} onClick={() => { if (typeof window.gtag === "function") window.gtag("event", "call_click", { blog_slug: blog.slug, source: "floating_contact" }); }}>
              <FiPhoneCall aria-hidden="true" /><span className="blog-floating-contact__label">Call now</span>
            </a>
          </nav>

          {(previousArticle || nextArticle) && <nav className="blog-detail-pagination" aria-label="Previous and next articles">{previousArticle?<Link to={`/blogs/${previousArticle.slug}`}><small>Previous guide</small><strong>{previousArticle.title}</strong></Link>:<span/>}{nextArticle?<Link to={`/blogs/${nextArticle.slug}`}><small>Next guide</small><strong>{nextArticle.title}</strong></Link>:null}</nav>}

          {related.length > 0 && <section className="blog-detail-related"><div className="blog-detail-related__head"><div><span><FiGrid /> Continue reading</span><h2>Related expert guides</h2></div><Link to="/blogs">View all articles <FiArrowRight /></Link></div><div className="blog-detail-related__grid">{related.map((item) => <article key={item._id || item.slug}><Link className={hasJaipurApplianceCover(item.slug) ? "blog-detail-related__image jaipur-appliance-card-cover" : "blog-detail-related__image"} to={`/blogs/${item.slug}`}><img src={blogVisual(item)} srcSet={hasJaipurApplianceCover(item.slug) ? blogVisualSrcSet(item) : undefined} sizes={hasJaipurApplianceCover(item.slug) ? "(max-width: 680px) calc(100vw - 30px), 380px" : undefined} alt={hasJaipurApplianceCover(item.slug) ? blogCoverAlt(item) : item.title} loading="lazy" /></Link><div><span>{item.category || "Home care"}</span><h3><Link to={`/blogs/${item.slug}`}>{item.title}</Link></h3><small>{blogReadingTime(item)}</small></div></article>)}</div></section>}
        </>}
      </main>
      <Footer />
    </>
  );
};

export default function BlogDetailsRoute() {
  const { blogSlug } = useParams();
  return <BlogDetails key={blogSlug} blogSlug={blogSlug} />;
}
