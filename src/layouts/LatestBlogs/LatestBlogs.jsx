import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import { motion } from "../../utils/motionLite";
import { FiArrowRight, FiClock } from "react-icons/fi";
import { getLatestBlogs } from "../../services/api";
import { blogPublishDate, blogReadingTime, blogVisual } from "../../utils/premiumAssets";
import { cardMotion, imageMotion, sectionReveal } from "../../utils/animations";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "../../styles/Home/lowerHomeRefresh.css";

const LatestBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    getLatestBlogs()
      .then((nextBlogs) => alive && setBlogs(nextBlogs))
      .catch(() => {
        if (alive) setError("Unable to load latest blogs.");
      })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  return (
    <motion.section className="home-journal" {...sectionReveal} layout aria-labelledby="latest-blogs-title">
      <div className="home-lower-shell">
        <motion.div className="home-lower-heading" {...sectionReveal}>
          <div>
            <span className="home-lower-kicker">The LocalPintu journal</span>
            <h2 id="latest-blogs-title">Small reads. Smarter home care.</h2>
            <p>Useful tips and fresh ideas, for the place you love.</p>
          </div>
          <Link to="/blogs" className="home-lower-link">All stories <FiArrowRight aria-hidden="true" /></Link>
        </motion.div>

        {loading && <div className="home-journal__loading" aria-label="Loading latest blogs">{Array.from({ length: 3 }, (_, index) => <div key={index}><i /><span /><span /></div>)}</div>}
        {!loading && error && <div className="home-journal__status" role="status">{error}</div>}
        {!loading && !error && blogs.length === 0 && <div className="home-journal__status">New home-care stories are on their way.</div>}

        {!loading && !error && blogs.length > 0 && (
          <Swiper
            className="home-journal__slider"
            modules={[Navigation, Pagination, Autoplay]}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            spaceBetween={20}
            breakpoints={{ 0: { slidesPerView: 1.12, spaceBetween: 14 }, 680: { slidesPerView: 2, spaceBetween: 20 }, 1100: { slidesPerView: 3, spaceBetween: 24 } }}
          >
            {blogs.map((blog, index) => (
              <SwiperSlide key={blog._id || blog.slug}>
                <motion.article className="home-journal-card" {...cardMotion}>
                  <Link className="home-journal-card__image" to={`/blogs/${blog.slug}`} aria-label={`Read ${blog.title}`}>
                    <motion.img src={blogVisual(blog, index)} alt={blog.title} loading="lazy" {...imageMotion} />
                    <span>{blog.category || "Home care"}</span>
                  </Link>
                  <div className="home-journal-card__body">
                    <div className="home-journal-card__meta">
                      <span>{blogPublishDate(blog)}</span>
                      <span><FiClock aria-hidden="true" /> {blogReadingTime(blog)}</span>
                    </div>
                    <h3><Link to={`/blogs/${blog.slug}`}>{blog.title}</Link></h3>
                    <p>{blog.excerpt}</p>
                    <Link to={`/blogs/${blog.slug}`} className="home-journal-card__link">Read story <FiArrowRight aria-hidden="true" /></Link>
                  </div>
                </motion.article>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </motion.section>
  );
};

export default LatestBlogs;
