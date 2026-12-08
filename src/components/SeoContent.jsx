import { Link } from "react-router-dom";
import { FiArrowRight, FiCheckCircle, FiHelpCircle, FiMapPin, FiShield } from "react-icons/fi";
import "../styles/Home/lowerHomeRefresh.css";
import { applianceLandingPages } from "../data/applianceLandingPages.js";

const faqs = [
  { q: "Which home services can I book in Jaipur?", a: "LocalPintu helps Jaipur households explore appliance repair, AC service, cleaning, plumbing, electrical, carpentry and other doorstep home-care services through clear service plans." },
  { q: "How does LocalPintu verify service professionals?", a: "Professional profiles, relevant skills and service records are reviewed before work is assigned. The platform also tracks job progress and uses customer verification when a service is completed." },
  { q: "Can I see the service price before booking?", a: "Yes. Available plans show their regular price, offer price and applicable visit charge before you add a service to your cart." },
  { q: "Which areas of Jaipur does LocalPintu serve?", a: "Availability is checked using the state, city, area and pincode selected on the website. Choose your exact location to see whether booking is currently available." },
];

export default function SeoContent() {
  const schema = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <section className="home-questions" aria-labelledby="home-questions-title">
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
      <div className="home-lower-shell home-questions__layout">
        <div className="home-questions__intro">
          <span className="home-lower-kicker"><FiMapPin aria-hidden="true" /> Made for life in Jaipur</span>
          <h2 id="home-questions-title">A few things you might be wondering.</h2>
          <p>From finding the right service to choosing your time slot, we keep home care straightforward.</p>
          <div className="home-questions__proof">
            <span><FiShield aria-hidden="true" /> Clear plans before you book</span>
            <span><FiCheckCircle aria-hidden="true" /> Customer verification on eligible jobs</span>
            <span><FiHelpCircle aria-hidden="true" /> Local help when you need it</span>
          </div>
          <Link className="home-lower-link" to="/applications">Browse home services <FiArrowRight aria-hidden="true" /></Link>
          <Link className="home-questions__guide" to="/blogs">Read our home-care guides</Link>
          <ul aria-label="Appliance services in Jaipur">
            {Object.entries(applianceLandingPages).map(([path, page]) => <li key={path}><Link to={path}>{page.heading}</Link></li>)}
          </ul>
        </div>
        <div className="home-questions__list">
          {faqs.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}<span aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
          <Link className="home-lower-link" to="/faqs">More questions? We can help <FiArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
