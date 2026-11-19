import "../styles/luxurySystem.css";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FaCheck, FaClipboardList, FaClock, FaHome, FaShieldAlt, FaTools } from "react-icons/fa";
import { trackBookingConversion } from "../utils/googleAdsConversion";
import { trackOpenAiAppointmentScheduled } from "../utils/openAiAdsPixel";
import { getBookingById } from "../services/api";
import { bookingSuccessUrl } from "../utils/bookingSuccessUrl";
import "../styles/booking/bookingService.css";

const cachedBooking = (bookingId) => {
  try {
    return JSON.parse(sessionStorage.getItem(`localpintu-booking-confirmation:${bookingId}`) || "null");
  } catch {
    return null;
  }
};

const displayName = (value) => typeof value === "string" ? "" : value?.title || "";

const BookingSuccess = () => {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const bookingCount = Math.max(1, Number(location.state?.bookingCount) || 1);
  const [booking, setBooking] = useState(() => cachedBooking(bookingId));
  const [loading, setLoading] = useState(() => !cachedBooking(bookingId));
  const [error, setError] = useState("");
  const bookedServiceLabel = displayName(booking?.serviceCategoryId)
    || displayName(booking?.childServiceId)
    || displayName(booking?.servicePlanId)
    || displayName(booking?.applianceServiceId);

  useEffect(() => {
    let alive = true;
    getBookingById(bookingId)
      .then((nextBooking) => { if (alive) { setBooking(nextBooking); try { trackBookingConversion(nextBooking); trackOpenAiAppointmentScheduled(nextBooking); } catch { /* Ads must not interrupt booking confirmation. */ } } })
      .catch(() => {
        if (alive) setError("Your booking is confirmed. The reference number will be available in My Bookings.");
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [bookingId]);

  useEffect(() => {
    if (!booking?._id) return;
    const canonicalUrl = bookingSuccessUrl(booking._id, {
      category: displayName(booking.serviceCategoryId),
      subService: displayName(booking.childServiceId),
      plan: displayName(booking.servicePlanId),
    });
    if (canonicalUrl !== location.pathname) {
      navigate(canonicalUrl, { replace: true, state: location.state });
    }
  }, [booking, location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!booking?._id) return;
    const serviceName = displayName(booking.applianceServiceId);
    const categoryName = displayName(booking.serviceCategoryId);
    const serviceType = displayName(booking.childServiceId);
    const planName = displayName(booking.servicePlanId);
    if (!serviceName && !categoryName && !serviceType && !planName) return;
    const eventKey = `localpintu-gtm-booking-success:v2:${booking._id}`;
    try {
      if (sessionStorage.getItem(eventKey)) return;
    } catch { /* Continue if browser storage is unavailable. */ }
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "booking_success",
      transaction_id: booking.bookingNumber || booking._id,
      booking_id: booking._id,
      booking_count: bookingCount,
      service_name: serviceName,
      service_category: categoryName,
      service_type: serviceType,
      service_plan: planName,
      value: Number(booking.paymentSummary?.payable ?? booking.paymentSummary?.totalAmount ?? 0),
      currency: "INR",
      ecommerce: {
        transaction_id: booking.bookingNumber || booking._id,
        value: Number(booking.paymentSummary?.payable ?? booking.paymentSummary?.totalAmount ?? 0),
        currency: "INR",
        items: [{
          item_id: booking.servicePlanId?._id || "",
          item_name: planName || serviceType || categoryName || serviceName,
          item_category: serviceName,
          item_category2: categoryName,
          item_category3: serviceType,
          price: Number(booking.paymentSummary?.payable ?? booking.paymentSummary?.totalAmount ?? 0),
          quantity: Number(booking.quantity) || 1,
        }],
      },
    });
    try {
      sessionStorage.setItem(eventKey, "1");
    } catch { /* Tracking must not interrupt the confirmation page. */ }
  }, [booking, bookingCount]);

  return (
    <main className="booking-service-page booking-result-page booking-arrival-page">
      <div className="booking-arrival-glow booking-arrival-glow--one" />
      <div className="booking-arrival-glow booking-arrival-glow--two" />
      <section className="booking-result-card booking-arrival-card">
        <div className="booking-arrival-check" aria-hidden="true"><span><FaCheck /></span><i /><i /><i /></div>
        <span className="booking-arrival-kicker"><FaShieldAlt /> Booking confirmed</span>
        <h1>{bookedServiceLabel ? `${bookedServiceLabel} booking confirmed.` : "Your expert is on the way."}</h1>
        <p className="booking-arrival-intro">Sit back and relax. A verified LocalPintu professional will reach you within the promised arrival window.</p>
        {booking && (displayName(booking.applianceServiceId) || displayName(booking.serviceCategoryId) || displayName(booking.childServiceId) || displayName(booking.servicePlanId)) ? <div className="booking-arrival-service"><small>Service booked</small><strong>{displayName(booking.applianceServiceId) || displayName(booking.serviceCategoryId) || displayName(booking.childServiceId)}</strong><span>{[displayName(booking.serviceCategoryId), displayName(booking.childServiceId), displayName(booking.servicePlanId)].filter(Boolean).join(" · ")}</span></div> : null}

        <div className="booking-arrival-promise">
          <div className="booking-arrival-clock"><FaClock /><span /></div>
          <div><small>Estimated arrival</small><strong>Within 1 hour</strong><p>Your expert is estimated to arrive within 1 hour of your selected date and time.</p></div>
          <div className="booking-arrival-route" aria-hidden="true"><i /><span><FaTools /></span><b /></div>
        </div>

        <div className="booking-arrival-trust">
          <span><FaShieldAlt /><b>Verified professional</b></span>
          <span><FaClock /><b>Timely doorstep visit</b></span>
          <span><FaCheck /><b>Booking protected</b></span>
        </div>

        {loading ? <div className="booking-arrival-reference is-loading">Preparing your booking reference…</div> : null}
        {error ? <p className="booking-status-message booking-status-message--error">{error}</p> : null}
        {booking ? <div className="booking-result-number booking-arrival-reference"><small>Booking reference</small><strong>{booking.bookingNumber}</strong><span>Keep this number handy for support.</span></div> : null}

        <div className="booking-result-actions booking-arrival-actions">
          <Link to={`/booking-details/${bookingId}`}><FaClipboardList /> View booking</Link>
          <Link to="/"><FaHome /> Back to home</Link>
        </div>
      </section>
    </main>
  );
};

export default BookingSuccess;
