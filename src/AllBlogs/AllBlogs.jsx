import { Helmet } from "react-helmet-async";
import { readBlogSnapshot } from "../utils/blogContent";
import { BLOG_SITE, blogCoverAlt, hasJaipurApplianceCover, serializeSchema } from "../utils/blogSeo";
import { useBlogDocumentHead } from "../hooks/useBlogDocumentHead";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiBookOpen, FiCalendar, FiClock } from "react-icons/fi";
import { getBlogs } from "../services/api";
import { blogPublishDate, blogReadingTime, blogVisual, blogVisualSrcSet } from "../utils/premiumAssets";
import "../styles/Allblogs/AllBlogs.css";

const AllBlogs = () => {
  useBlogDocumentHead();
  const [snapshot] = useState(() => readBlogSnapshot("/blogs"));
  const [blogs, setBlogs] = useState(snapshot?.blogs || []);
  const [loading, setLoading] = useState(!snapshot?.blogs);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    getBlogs()
      .then((items) => alive && setBlogs(items))
      .catch(() => {
        if (alive && !snapshot?.blogs) setError("Unable to load the journal right now. Please try again later.");
      })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [snapshot]);

  const visibleBlogs = blogs.filter((blog) => blog.slug !== "ro-installation-service-jaipur");
  const featured = visibleBlogs[0];
  const articles = visibleBlogs.slice(1);
  const featuredHasApplianceCover = hasJaipurApplianceCover(featured?.slug);

  return (
    <section className="allBlogs" id="all-articles" aria-labelledby="all-blogs-title">
      {!loading && !error && visibleBlogs.length > 0 && <Helmet><script type="application/ld+json">{serializeSchema({
        "@context": "https://schema.org", "@type": "CollectionPage", "@id": BLOG_SITE + "/blogs#collection",
        url: BLOG_SITE + "/blogs", name: "LocalPintu Home Care Journal",
        mainEntity: { "@type": "ItemList", itemListElement: visibleBlogs.map((blog, index) => ({
          "@type": "ListItem", position: index + 1, name: blog.title, url: BLOG_SITE + "/blogs/" + encodeURIComponent(blog.slug),
        })) },
      })}</script></Helmet>}
      <div className="allBlogs__container">
        <header className="allBlogs__heading" data-reveal="up">
          <div><span><FiBookOpen /> Browse the journal</span><h2 id="all-blogs-title">Ideas, guides and <em>expert know-how.</em></h2><p>Explore practical stories created to make home care simpler, safer and more rewarding.</p></div>
          <strong>{visibleBlogs.length}<small>Published stories</small></strong>
        </header>

        {loading && <div className="allBlogs__skeletons" aria-label="Loading blogs">{Array.from({ length: 6 }, (_, index) => <div className="allBlogs__skeleton" key={index}><i /><span /><span /><small /></div>)}</div>}
        {!loading && error && <div className="allBlogs__status allBlogs__status--error" role="alert"><FiBookOpen /><strong>Our journal is taking a moment</strong><p>{error}</p></div>}
        {!loading && !error && visibleBlogs.length === 0 && <div className="allBlogs__status"><FiBookOpen /><strong>No stories published yet</strong><p>Please check back soon for home-care guides and updates.</p></div>}

        {!loading && !error && featured && (
          <>
            <article className="allBlogs__featured" data-reveal="up">
              <Link className={featuredHasApplianceCover ? "allBlogs__featuredImage jaipur-appliance-featured-cover" : "allBlogs__featuredImage"} to={`/blogs/${featured.slug}`}><img src={blogVisual(featured)} srcSet={featuredHasApplianceCover ? blogVisualSrcSet(featured) : undefined} sizes={featuredHasApplianceCover ? "(max-width: 850px) calc(100vw - 48px), 660px" : undefined} alt={featuredHasApplianceCover || featured.imageAlt ? blogCoverAlt(featured) : featured.title} loading="lazy" decoding="async" width="1200" height={featuredHasApplianceCover ? 750 : 675} /><span /><small>Featured story</small></Link>
              <div className="allBlogs__featuredCopy"><span className="allBlogs__category">{featured.category || "Home care"}</span><div className="allBlogs__meta"><span><FiCalendar /> {blogPublishDate(featured)}</span><span><FiClock /> {blogReadingTime(featured)}</span></div><h3><Link to={`/blogs/${featured.slug}`}>{featured.title}</Link></h3><p>{featured.excerpt}</p><Link className="allBlogs__read" to={`/blogs/${featured.slug}`}>Read featured story <span><FiArrowRight /></span></Link></div>
            </article>

            {articles.length > 0 && <div className="allBlogs__sectionLabel"><span>More from LocalPintu</span><small>{articles.length} more {articles.length === 1 ? "story" : "stories"}</small></div>}
            <div className="allBlogs__grid">
              {articles.map((blog, index) => (
                <article className="allBlogs__card" key={blog._id || blog.slug} data-reveal="up" style={{ "--reveal-delay": `${(index % 3) * 70}ms` }}>
                  <Link className={hasJaipurApplianceCover(blog.slug) ? "allBlogs__image jaipur-appliance-card-cover" : "allBlogs__image"} to={`/blogs/${blog.slug}`} aria-label={`Read ${blog.title}`}><img src={blogVisual(blog)} srcSet={hasJaipurApplianceCover(blog.slug) ? blogVisualSrcSet(blog) : undefined} sizes={hasJaipurApplianceCover(blog.slug) ? "(max-width: 600px) calc(100vw - 48px), (max-width: 900px) 45vw, 400px" : undefined} alt={hasJaipurApplianceCover(blog.slug) || blog.imageAlt ? blogCoverAlt(blog) : blog.title} loading="lazy" decoding="async" /><span className="allBlogs__category">{blog.category || "Home care"}</span><small>{String(index + 2).padStart(2, "0")}</small></Link>
                  <div className="allBlogs__content"><div className="allBlogs__meta"><span><FiCalendar /> {blogPublishDate(blog)}</span><span><FiClock /> {blogReadingTime(blog)}</span></div><h3><Link to={`/blogs/${blog.slug}`}>{blog.title}</Link></h3><p>{blog.excerpt}</p><Link className="allBlogs__read" to={`/blogs/${blog.slug}`}>Read article <span><FiArrowRight /></span></Link></div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default AllBlogs;
