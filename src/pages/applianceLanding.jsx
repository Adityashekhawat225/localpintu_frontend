import { setupLinks } from "../data/setupLinks.js";
import { Link, useLocation } from "react-router-dom";
import Nav from "../layouts/nav";
import Footer from "../layouts/Footer";
import { applianceBookingNote, applianceLandingPages } from "../data/applianceLandingPages.js";
import { seoPathname } from "../utils/routeSeoPolicy.js";
import "../styles/applicationStyle/applicationStyling.css";

export default function ApplianceLanding() {
  const { pathname } = useLocation();
  const page = applianceLandingPages[seoPathname(pathname, Object.keys(applianceLandingPages))];
  return <>
    <Nav />
    <main className="application-services-section">
      <h1>{page.heading}</h1>
      <p>{page.description}</p>
      <h2>Plans and availability</h2>
      <p>{applianceBookingNote}</p>
      <p><Link to={page.booking}>View available plans</Link></p>
      <p><Link to={page.guide}>{page.guideLabel}</Link></p>
      <ul>{setupLinks[page.booking.split("?category=")[1]]?.map(([slug, title]) => (
        <li key={slug}><Link to={`/blogs/${slug}/`}>{title}</Link></li>
      ))}</ul>
    </main>
    <Footer />
  </>;
}
