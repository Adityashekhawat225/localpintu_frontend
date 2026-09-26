import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaClock, FaEnvelope, FaFacebookF, FaInstagram, FaLinkedinIn,
  FaMapMarkerAlt, FaPhoneAlt, FaYoutube,
} from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
const mainlogo = "/localpintu-wordmark.svg";
import { getApplianceServices } from "../services/api";
import { useSiteSettings } from "../context/SiteSettingsContext";
import "../styles/Home/lowerHomeRefresh.css";

const exploreLinks = [
  ["About LocalPintu", "/about"],
  ["All services", "/#home-services"],
  ["Expert guides", "/blogs"],
  ["FAQs", "/faqs"],
  ["Contact us", "/contact"],
  ["My account", "/profile"],
  ["My orders", "/orders"],
  ["Privacy Policy", "/privacy-policy"],
  ["Terms & Conditions", "/terms-and-conditions"],
  ["Refund & Cancellation", "/refund-policy"],
];

export default function Footer() {
  const [services, setServices] = useState([]);
  const site = useSiteSettings();
  const socialLinks = [
    ["Facebook", site.facebookUrl, FaFacebookF], ["Instagram", site.instagramUrl, FaInstagram],
    ["YouTube", site.youtubeUrl, FaYoutube], ["LinkedIn", site.linkedinUrl, FaLinkedinIn],
  ].filter(([, url]) => Boolean(url));

  useEffect(() => {
    let alive = true;
    getApplianceServices()
      .then((items) => alive && setServices(items.slice(0, 6)))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <footer className="site-footer">
      <div className="home-lower-shell">
        <div className="site-footer__top">
          <Link to="/" className="site-footer__brand">
            <img className="brand-lockup" src={mainlogo} alt={`${site.businessName} logo`} width="180" height="39" loading="lazy" decoding="async" />
          </Link>
          <Link to="/#home-services" className="home-lower-link">Find your next service <FiArrowRight aria-hidden="true" /></Link>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__about">
            <h2>Good care starts close to home.</h2>
            <p>From everyday fixes to a little extra care. Find local professionals and service plans that work for you.</p>
            <div className="site-footer__socials" aria-label="Social media">
              {socialLinks.map(([label, url, SocialIcon]) => <a href={url} key={label} target="_blank" rel="noreferrer" aria-label={label}><SocialIcon /></a>)}
            </div>
          </div>

          <nav className="site-footer__column" aria-label="Footer navigation">
            <h3>LocalPintu</h3>
            {exploreLinks.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}
          </nav>

          <nav className="site-footer__column" aria-label="Popular services">
            <h3>Explore services</h3>
            {services.length
              ? services.map((service) => <Link key={service._id} to={`/applications/${service.slug}`}>{service.title}</Link>)
              : <Link to="/applications">Browse all services</Link>}
          </nav>

          <div className="site-footer__column site-footer__contact">
            <h3>Here to help</h3>
            <a href={site.phoneHref} className="site-footer__contact-item"><FaPhoneAlt aria-hidden="true" /><span><small>Call us</small><strong>{site.phoneDisplay}</strong></span></a>
            <a href={site.emailHref} className="site-footer__contact-item"><FaEnvelope aria-hidden="true" /><span><small>Email us</small><strong>{site.email}</strong></span></a>
            <div className="site-footer__contact-item"><FaMapMarkerAlt aria-hidden="true" /><span><small>Find us</small><strong>{site.fullAddress}</strong></span></div>
            <div className="site-footer__contact-item"><FaClock aria-hidden="true" /><span><small>Opening hours</small><strong>{site.openingHours}</strong></span></div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>&copy; {new Date().getFullYear()} LocalPintu. All rights reserved.</p>
          <div><Link to="/privacy-policy">Privacy</Link><Link to="/terms-and-conditions">Terms</Link><Link to="/contact">Help &amp; support</Link></div>
        </div>
      </div>
    </footer>
  );
}
