import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiPause, FiPlay } from "react-icons/fi";
import "../../styles/Home/careFilm.css";

const journey = [
  { title: "Find your service", text: "Explore care for your home, all in one place." },
  { title: "Pick a convenient time", text: "Choose a visit that fits around your day." },
  { title: "Leave it to the expert", text: "A local professional takes care of the rest." },
];

const VideoSection = () => {
  const videoRef = useRef(null);
  const wantsPlayback = useRef(true);
  const hasError = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    wantsPlayback.current = !reducedMotion.matches && !navigator.connection?.saveData;
    let isVisible = false;
    let disposed = false;

    const syncPlayback = () => {
      if (disposed || hasError.current) return;
      if (isVisible && !document.hidden && wantsPlayback.current) {
        video.play().catch(() => { /* The play button remains available if autoplay is blocked. */ });
      } else {
        video.pause();
      }
    };
    const onMotionChange = () => {
      if (reducedMotion.matches) wantsPlayback.current = false;
      syncPlayback();
    };
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      syncPlayback();
    }, { threshold: [0, 0.2] });

    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", onMotionChange);
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      reducedMotion.removeEventListener("change", onMotionChange);
      video.pause();
    };
  }, []);

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video || videoError) return;
    if (video.paused) {
      wantsPlayback.current = true;
      try {
        await video.play();
      } catch {
        wantsPlayback.current = false;
      }
    } else {
      wantsPlayback.current = false;
      video.pause();
    }
  };

  return (
    <section className="care-film" aria-labelledby="how-it-works-title">
      <div className="care-film__inner">
        <div className="care-film__intro">
          <span className="care-film__eyebrow">The LocalPintu way</span>
          <h2 id="how-it-works-title">Little jobs.<br /><span>A lighter day.</span></h2>
          <p>More time for what you love. A little help with everything else.</p>
          <a className="care-film__link" href="#home-services">Find your next service <FiArrowUpRight aria-hidden="true" /></a>
        </div>

        <figure className="care-film__player">
          {videoError ? (
            <img className="care-film__media" src="/media/localpintu-care-film-poster.webp?v=orange-20260930" alt="Male plumbing professional repairing a kitchen sink" width="960" height="600" loading="lazy" />
          ) : (
            <video
              className="care-film__media"
              ref={videoRef}
              src="/media/localpintu-care-film.mp4?v=orange-20260930"
              poster="/media/localpintu-care-film-poster.webp?v=orange-20260930"
              width="960"
              height="600"
              muted
              loop
              playsInline
              preload="none"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => { hasError.current = true; setVideoError(true); setIsPlaying(false); }}
              aria-label="A silent service film featuring cleaning, appliance care, painting and plumbing"
              aria-describedby="care-film-description"
            />
          )}
          <figcaption className="care-film__caption">
            <div><strong>Care, made simple.</strong><span id="care-film-description">{videoError ? "A glimpse of everyday care" : "15-second service film · No audio"}</span></div>
            {!videoError && <button type="button" className="care-film__play" onClick={togglePlayback} aria-label={isPlaying ? "Pause service film" : "Play service film"}>{isPlaying ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}<span>{isPlaying ? "Pause" : "Play"}</span></button>}
          </figcaption>
          {videoError && <p className="care-film__fallback" role="status">The film couldn't load. You can still explore all our services.</p>}
        </figure>

        <ol className="care-film__steps" aria-label="How LocalPintu works">
          {journey.map((step, index) => <li key={step.title}><span className="care-film__number">0{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}
        </ol>
      </div>
    </section>
  );
};

export default VideoSection;
