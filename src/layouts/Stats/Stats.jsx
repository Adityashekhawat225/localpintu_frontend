import { useEffect, useState } from "react";
import { FaBlog, FaCheckCircle, FaLayerGroup, FaTools } from "react-icons/fa";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { getApplianceServices, getBlogs, getServicePlans } from "../../services/api";
import "../../styles/Home/lowerHomeRefresh.css";

const cardMeta = [
  { icon: <FaTools />, title: "Services to explore", desc: "Care for more of your home." },
  { icon: <FaLayerGroup />, title: "Service plans", desc: "Find an option that fits." },
  { icon: <FaCheckCircle />, title: "Plans with prices", desc: "Compare before you book." },
  { icon: <FaBlog />, title: "Home-care guides", desc: "A little everyday know-how." },
];

export default function Stats() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([getApplianceServices(), getServicePlans(), getBlogs()])
      .then(([services, plans, blogs]) => {
        if (!alive) return;
        const values = [
          services.status === "fulfilled" ? services.value.length : null,
          plans.status === "fulfilled" ? plans.value.length : null,
          plans.status === "fulfilled" ? plans.value.filter((item) => Number(item.offerPrice) >= 0).length : null,
          blogs.status === "fulfilled" ? blogs.value.length : null,
        ];
        setStats(cardMeta.map((item, index) => ({ ...item, number: values[index] })).filter((item) => item.number !== null));
      })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  return (
    <section className="home-catalogue" aria-labelledby="marketplace-title">
      <div className="home-lower-shell">
        <div className="home-lower-heading">
          <div>
            <span className="home-lower-kicker">A little more peace of mind</span>
            <h2 id="marketplace-title">Good care. Plenty of choice.</h2>
            <p>Explore our services, compare plans and make yourself at home.</p>
          </div>
          <Link className="home-lower-link" to="/applications">Explore services <FiArrowRight aria-hidden="true" /></Link>
        </div>
        <div className="home-catalogue__grid" aria-busy={loading}>
          {loading
            ? Array.from({ length: 4 }, (_, index) => <div className="home-catalogue__loading" key={index} aria-hidden="true" />)
            : stats.map((item) => (
              <article key={item.title} className="home-catalogue__item">
                <div className="home-catalogue__number"><span aria-hidden="true">{item.icon}</span><strong>{item.number}</strong></div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
        </div>
        {!loading && stats.length > 0 && <p className="home-catalogue__note">Based on our current service catalogue.</p>}
      </div>
    </section>
  );
}
