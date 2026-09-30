import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiPause, FiPlay } from "react-icons/fi";
import electricianPhoto from "../assets/spotlight/electrician.webp";
import acPhoto from "../assets/blog-premium/air-conditioner-repair-services-start-from-199.webp";
import plumbingPhoto from "../assets/premium/webp/service-plumbing.webp";
import applianceCarePhoto from "../assets/blog-premium/localpintu-appliance-editorial.optimized.webp";
import paintingPhoto from "../assets/spotlight/painting-worker-male.webp";

const slides = [
  { label: "AC & appliance care", title: "A little care.\nMore comfort.", text: "Give your everyday essentials the care they deserve.", action: "Explore AC services", to: "/applications/appliance-repair?category=ac-repair-services", image: acPhoto, alt: "Male AC technician repairing a clearly visible wall-mounted air conditioner", tone: "violet" },
  { label: "Electrical services", title: "Small fixes.\nBrighter days.", text: "Expert help for the switches, lights and wiring at home.", action: "Find an electrician", to: "/applications/home-repair?category=electrician", image: electricianPhoto, alt: "Electrician working on a home electrical panel", tone: "blue" },
  { label: "Plumbing & repairs", title: "Less dripping.\nMore living.", text: "Get everyday plumbing problems off your to-do list.", action: "Explore plumbing", to: "/applications/home-repair?category=plumber", image: plumbingPhoto, alt: "Male plumber repairing a kitchen sink", tone: "mint" },
  { label: "Washing machine care", title: "Laundry days.\nBack on track.", text: "Get reliable help to keep your washing machine running smoothly.", action: "Explore washing machine repair", to: "/applications/appliance-repair/washing-machine", image: applianceCarePhoto, alt: "Male appliance technician repairing a washing machine", tone: "violet" },
  { label: "Painting & care", title: "New colour.\nNew beginnings.", text: "Give your favourite spaces a fresh look with local experts.", action: "Explore painting", to: "/applications/home-repair?category=painter", image: paintingPhoto, alt: "Male painter with a paint roller and colour samples", tone: "blue" },
];

export default function ServiceSpotlight() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const touchStart = useRef(null);
  const keyboardNavigation = useRef(false);
  useEffect(() => {
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const clearHover = () => setHovered(false);
    const trackKeyboard = (event) => { if (event.key === "Tab") keyboardNavigation.current = true; };
    hover.addEventListener("change", clearHover);
    window.addEventListener("keydown", trackKeyboard, true);
    return () => {
      hover.removeEventListener("change", clearHover);
      window.removeEventListener("keydown", trackKeyboard, true);
    };
  }, []);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((value) => (value + 1) % slides.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [active, paused, hovered, focused, reducedMotion]);
  const move = (direction) => setActive((value) => (value + direction + slides.length) % slides.length);

  return <section className="service-spotlight" aria-label="Service highlights" aria-roledescription="carousel"
    onPointerEnter={(event) => { if (event.pointerType === "mouse" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) setHovered(true); }}
    onPointerLeave={() => setHovered(false)}
    onPointerDownCapture={(event) => {
      keyboardNavigation.current = false;
      setFocused(false);
      if (event.pointerType !== "mouse") setHovered(false);
    }}
    onFocusCapture={() => setFocused(keyboardNavigation.current)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
    onTouchEnd={(event) => {
      if (!touchStart.current) return;
      const dx = event.changedTouches[0].clientX - touchStart.current.x;
      const dy = event.changedTouches[0].clientY - touchStart.current.y;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      touchStart.current = null;
    }} onTouchCancel={() => { touchStart.current = null; }}>
    <div className="spotlight-window" aria-live={paused || focused ? "polite" : "off"}>
      {slides.map((slide, index) => <article key={slide.label} className={`spotlight-slide spotlight-slide--${slide.tone}`} hidden={index !== active} aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}>
        <div className="spotlight-copy"><span>{slide.label}</span><h2>{slide.title.split("\n")[0]}<em>{slide.title.split("\n")[1]}</em></h2><p>{slide.text}</p><Link to={slide.to}>{slide.action} <FiArrowRight /></Link></div>
        <img src={slide.image} alt={slide.alt} width="600" height="800" fetchPriority={index === 0 ? "high" : "low"} loading="eager" decoding="async" />
      </article>)}
    </div>
    <div className="spotlight-controls">
      <div className="spotlight-dots">{slides.map((slide, index) => <button key={slide.label} type="button" aria-label={`Show ${slide.label}`} aria-current={index === active ? "true" : undefined} onClick={() => setActive(index)}><span /></button>)}</div>
      <div className="spotlight-arrows"><button type="button" onClick={() => move(-1)} aria-label="Previous highlight"><FiArrowLeft /></button>{!reducedMotion && <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play highlights" : "Pause highlights"}>{paused ? <FiPlay /> : <FiPause />}</button>}<button type="button" onClick={() => move(1)} aria-label="Next highlight"><FiArrowRight /></button></div>
    </div>
  </section>;
}
