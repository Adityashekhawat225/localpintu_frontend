import { trackBookingConversion, rememberConversionBookings } from "../utils/googleAdsConversion";
import { trackOpenAiAppointmentScheduled } from "../utils/openAiAdsPixel";
import "../styles/luxurySystem.css";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { FiArrowLeft, FiCalendar, FiCheckCircle, FiClock, FiEdit3, FiLock, FiMapPin, FiMinus, FiNavigation, FiPlus, FiUser } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Nav from "../layouts/nav";
import Footer from "../layouts/Footer";
import CheckoutPaymentOptions from "../components/CheckoutPaymentOptions";
import LocationPicker from "../components/LocationPicker";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useLocationPreference } from "../hooks/useLocationPreference";
import { calculatePricing, usePriceBreakdown } from "../hooks/usePricingSettings";
import { createBooking, createRazorpayOrder, getBookingById, getSlotAvailability, getCheckoutSlotSettings, readCheckoutSlotSettings, initiatePayuPayment, updateProfile, verifyRazorpayPayment } from "../services/api";
import { checkoutCartKey, readCheckoutDraft, saveCheckoutDraft, clearCheckoutDraft, readCheckoutPayment, saveCheckoutPayment, clearCheckoutPayment } from "../utils/checkoutDraft";
import { bookingSuccessUrl } from "../utils/bookingSuccessUrl";
import { toast } from "../utils/toast";
import "../styles/commerce.css";
import "../styles/locationCheckout.css";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
const slotStart = (slot) => { const match = String(slot).match(/^(\d{2}):(\d{2})\s*(AM|PM)/i); if (!match) return 0; let hour = Number(match[1]) % 12; if (match[3].toUpperCase() === "PM") hour += 12; return hour * 60 + Number(match[2]); };
const isPastSlot = (date, slot) => { if (!date) return false; const selected = new Date(`${date}T00:00:00`), now = new Date(); if (selected.toDateString() !== now.toDateString()) return selected < new Date(now.getFullYear(), now.getMonth(), now.getDate()); return slotStart(slot) <= now.getHours() * 60 + now.getMinutes(); };
const isDriverItem = (item) => item.slugPath?.startsWith("/applications/book-a-driver/");
const formatBookingTime = (time) => {
  const [hours, minutes] = time.split(":");
  const hour = Number(hours);
  return `${String(hour % 12 || 12).padStart(2, "0")}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
};

const includedDriverHours = (item) => {
  const slug = item.slugPath?.split("/").at(-1);
  if (slug === "book-a-driver-full-day-12-hours") return 12;
  return Number(slug?.match(/^book-a-driver-hourly-(6|8|10)-hours$/)?.[1] || 0);
};
const endTimeAfter = (start, hours) => {
  if (!start) return "";
  const [hour, minute] = start.split(":").map(Number);
  return `${String((hour + hours) % 24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};
const indiaClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const currentMinute = () => Math.floor(Date.now() / 60000) * 60000;
const driverStartTimestamp = (date, time) => Date.parse(`${date}T${time}:00+05:30`);
const driverTimes = Array.from({ length: 1440 }, (_, index) => {
  const hour = String(Math.floor(index / 60)).padStart(2, "0");
  const minute = String(index % 60).padStart(2, "0");
  return `${hour}:${minute}`;
});

function DriverTimeField({ label, value, onChange, earliest = "", popupRef }) {
  const localPopup = useRef(null);
  const popup = popupRef || localPopup;
  const available = driverTimes.filter((time) => time > earliest);
  const hours = [...new Set(available.map((time) => time.slice(0, 2)))];
  const hour = available.includes(value) ? value.slice(0, 2) : "";
  const minutes = available.filter((time) => time.startsWith(hour + ":"));

  return <fieldset className={popupRef ? "driver-time-field driver-start-time" : "driver-time-field"}>
    <legend className={popupRef ? "driver-time-legend" : undefined}>{label} (IST)</legend>
    <details className="driver-time-popup" ref={popup} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }} onKeyDown={(event) => {
      if (event.key === "Escape" && popup.current.open) {
        popup.current.open = false;
        popup.current.querySelector("summary").focus();
      }
    }}>
      <summary aria-label={hour ? `Change ${label.toLowerCase()}, ${formatBookingTime(value)} IST` : `Choose ${label.toLowerCase()} (IST)`}>
        <FiClock aria-hidden="true"/>{hour ? formatBookingTime(value) : "Select time"}
      </summary>
      <div className="driver-time-options">
        <div className="driver-time-heading">
          <FiClock aria-hidden="true"/>
          <strong>{label} <span>IST</span></strong>
        </div>
        {hours.length ? <>
          <label>Hour<select value={hour} onChange={(event) => {
            const selectedHour = event.target.value;
            onChange(available.find((time) => time.startsWith(selectedHour + ":")) || "");
          }}>
            <option value="">Select hour</option>
            {hours.map((option) => <option key={option} value={option}>
              {formatBookingTime(option + ":00").replace(":00", "")}
            </option>)}
          </select></label>
          <label>Minute<select value={hour ? value : ""} onChange={(event) => onChange(event.target.value)} disabled={!hour}>
            {!hour && <option value="">Select minute</option>}
            {minutes.map((time) => <option key={time} value={time}>{formatBookingTime(time)}</option>)}
          </select></label>
          <button type="button" disabled={!hour} onClick={() => {
            popup.current.open = false;
            popup.current.querySelector("summary").focus();
          }}>Done</button>
        </> : <small role="status">No upcoming times. Choose another date.</small>}
      </div>
    </details>
  </fieldset>;
}

function DriverDurationSlider({ id, planTitle, min, max, hours, onChange }) {
  const [dragValue, setDragValue] = useState(null);
  const value = Math.min(max, Math.max(min, dragValue ?? hours));
  const progress = max > min ? (value - min) / (max - min) * 100 : 0;

  return <input id={id} type="range" min={min} max={max} step={dragValue === null ? 1 : "any"} value={value}
    disabled={max === min}
    aria-label={`${planTitle} duration`}
    aria-valuetext={`${hours} hours, ${hours - min} additional`}
    style={{ "--driver-duration-progress": `${progress}%` }}
    onPointerDown={() => setDragValue(hours)}
    onPointerUp={() => setDragValue(null)}
    onPointerCancel={() => setDragValue(null)}
    onBlur={() => setDragValue(null)}
    onChange={(event) => {
      const next = event.target.valueAsNumber;
      if (dragValue !== null) setDragValue(next);
      const rounded = Math.round(next);
      if (rounded !== hours) onChange(rounded);
    }} />;
}

const loadRazorpay = () => new Promise((resolve, reject) => { if (window.Razorpay) return resolve(); const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onload = resolve; script.onerror = () => reject(new Error("Razorpay checkout could not load.")); document.head.append(script); });

export default function CheckoutPage() {
  const cart = useCart(), { customer, isAuthenticated, logout, setCustomer } = useAuth(), location = useLocationPreference(), navigate = useNavigate();
  const route = useLocation();
  const cartKey = checkoutCartKey(cart.items, cart.productItems);
  const [draft] = useState(() => readCheckoutDraft(cartKey));
  const resumeRef = useRef(Boolean(draft?.pending && new URLSearchParams(route.search).get("resume") === "1"));
  const [resuming, setResuming] = useState(Boolean(draft?.pending && new URLSearchParams(route.search).get("resume") === "1"));
  const [availabilityError, setAvailabilityError] = useState("");
  const [slotAttempt, setSlotAttempt] = useState(0);
  const [slotSettings, setSlotSettings] = useState(readCheckoutSlotSettings);
  useEffect(() => { let active = true; getCheckoutSlotSettings().then(value => { if (active) setSlotSettings(value); }).catch(() => {}); return () => { active = false; }; }, []);
  const submitting = useRef(false);
  const pendingLogin = useRef(Boolean(draft?.pending));
  const [availabilityKey, setAvailabilityKey] = useState("");
  const savedCustomerName = customer?.fullName && customer.fullName !== "Customer" ? customer.fullName : "";
  const [form, setForm] = useState(() => draft?.form || { customerName: savedCustomerName, bookingDate: "", timeSlot: "", address: customer?.address || "", pincode: customer?.pincode || "", locationLink: "" });
  const [editingName, setEditingName] = useState(!(draft?.form?.customerName || savedCustomerName));
  const [nameError, setNameError] = useState("");
  const [locationMode, setLocationMode] = useState(draft?.locationMode || "current");
  const [detectionRequested, setDetectionRequested] = useState(false);
  const detectCurrentLocation = () => {
    setLocationMode("current");
    setDetectionRequested(true);
    location.refreshLocation();
  };
  const currentLocationDetected = detectionRequested && !location.loadingLocation && !location.locationError && Boolean(location.coordinates);
  const locationPermissionBlocked = /permission (?:is blocked|denied)/i.test(location.locationError || "");
  const [method, setMethod] = useState(draft?.method || "cod"), [busy, setBusy] = useState(false), [error, setError] = useState(""), [availability, setAvailability] = useState([]);
  const pin = location.selectedPincode?.code || form.pincode;
  const detectedAddress = [
    location.selectedArea?.exactAddress || location.selectedArea?.name,
    location.selectedCity?.name,
    location.selectedState?.name,
    location.selectedPincode?.code,
  ].filter((value, index, values) => value && values.indexOf(value) === index).join(", ");
  const serviceAddress = locationMode === "manual" ? form.address.trim() : [form.address.trim(), detectedAddress].filter(Boolean).join(", ");
  const serviceLocationLink = locationMode === "manual" ? form.locationLink.trim() : "";
  const hasDriver = cart.items.some(isDriverItem);
  const hasRegularServices = cart.items.some((item) => !isDriverItem(item));
  const serviceIds = useMemo(() => [...new Set(cart.items.filter((item) => !isDriverItem(item)).map((item) => item.childId).filter(Boolean))], [cart.items]);
  const { driverStartTime = "" } = form;
  const [driverNow, setDriverNow] = useState(currentMinute);
  const driverTimePopupRef = useRef(null);
  const focusDriverTime = useRef(false);
  const [todayIST, currentTimeIST] = indiaClock.format(driverNow).split(" ");
  const earliestDriverTime = form.bookingDate < todayIST ? "23:59" : form.bookingDate === todayIST ? currentTimeIST : "";
  useEffect(() => {
    if (!hasDriver) return;
    const refresh = () => setDriverNow(currentMinute());
    refresh();
    const interval = window.setInterval(refresh, 1000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [hasDriver]);
  useEffect(() => {
    if (focusDriverTime.current) {
      focusDriverTime.current = false;
      const popup = driverTimePopupRef.current;
      if (popup) {
        popup.open = true;
        (popup.querySelector("select") || popup.querySelector("summary"))?.focus();
      }
    }
  }, [form.bookingDate]);

  const changeBookingDate = (event) => {
    const bookingDate = event.target.value;
    if (hasDriver) {
      setDriverNow(currentMinute());
      focusDriverTime.current = Boolean(bookingDate && bookingDate !== form.bookingDate);
    }
    setForm({ ...form, bookingDate, timeSlot: "", ...(hasDriver ? {
      driverStartTime: "",
    } : {}) });
  };
  const driverItems = cart.items.filter(isDriverItem);
  const driverSchedules = new Map(driverItems.map((item) => {
    const includedHours = includedDriverHours(item);
    const minHours = includedHours || 1;
    const maxHours = includedHours ? 23 : 24;
    const defaultHours = includedHours || maxHours;
    const hours = Math.max(minHours, Math.min(maxHours, Number(form.driverHoursByPlan?.[item.planId]) || defaultHours));
    const endTime = endTimeAfter(driverStartTime, hours);
    const range = driverStartTime && endTime
      ? `${formatBookingTime(driverStartTime)} - ${formatBookingTime(endTime)}${hours === 24 ? " (next day)" : ""}` : "";
    return [item.planId, { includedHours, minHours, maxHours, hours, endTime, range, overnight: Boolean(range && endTime <= driverStartTime) }];
  }));
  const extraDriverCharge = driverItems.reduce((sum, item) => {
    const { includedHours, hours } = driverSchedules.get(item.planId);
    return sum + (includedHours ? (hours - includedHours) * 100 * Math.max(1, Number(item.quantity || 1)) : 0);
  }, 0);
  const driverStartIsFuture = driverStartTimestamp(form.bookingDate, driverStartTime) > driverNow;
  const breakdown = usePriceBreakdown(cart.serviceSubtotal, cart.productSubtotal, 0, cart.servicePlatformFee);
  const pricing = { ...breakdown, settingsReady: breakdown.settingsReady, settingsError: breakdown.settingsError || cart.pricesError };
  if (extraDriverCharge) {
    const settings = breakdown.settings;
    const taxMultiplier = 1 + (settings.gstEnabled ? Number(settings.gstPercentage || 0) / 100 : 0);
    const estimatedCents = Math.round(extraDriverCharge / taxMultiplier * 100);
    for (const adjustment of [0, 1, -1, 2, -2]) {
      const extended = calculatePricing({
        serviceSubtotal: cart.serviceSubtotal + (estimatedCents + adjustment) / 100,
        productSubtotal: cart.productSubtotal,
        platformFee: cart.servicePlatformFee,
        settings,
      });
      if (extended.totalAmount === breakdown.totalAmount + extraDriverCharge) {
        Object.assign(pricing, extended);
        break;
      }
    }
  }
  const currentAvailabilityKey = JSON.stringify([form.bookingDate, serviceIds, location.selectedAreaId]);
  const canLoadAvailability = Boolean(form.bookingDate && serviceIds.length && location.selectedAreaId);
  const currentSlots = availabilityKey === currentAvailabilityKey && !availabilityError ? availability : (slotSettings?.enabledSlots || []).map(timeSlot => ({ timeSlot, available: true }));
  const selectedSlot = canLoadAvailability ? currentSlots.find(item => item.timeSlot === form.timeSlot) : null;
  const visibleSlots = currentSlots.map(row => row.timeSlot).filter(slot => !isPastSlot(form.bookingDate, slot));
  const hasResolvedArea = Boolean(location.selectedStateId && location.selectedCityId && location.selectedAreaId);
  const regularScheduleValid = !hasRegularServices || (form.timeSlot && !isPastSlot(form.bookingDate, form.timeSlot));
  const driverScheduleValid = !hasDriver || (driverStartIsFuture && driverItems.every((item) => driverSchedules.get(item.planId).range));
  const detailsValid = Boolean(cart.items.length && hasResolvedArea && form.bookingDate && regularScheduleValid && driverScheduleValid && serviceAddress.trim().length > 0 && /^\d{6}$/.test(pin));

  const valid = detailsValid && (!hasRegularServices || Boolean(selectedSlot?.available));

  useEffect(() => {
    if (resuming || !canLoadAvailability) return undefined;
    let active = true;
    getSlotAvailability({ bookingDate: form.bookingDate, childServiceIds: serviceIds.join(","), areaId: location.selectedAreaId }).then((rows) => { if (active) { setAvailability(rows); setAvailabilityError(""); setAvailabilityKey(currentAvailabilityKey); } }).catch(() => { if (active) { setAvailability([]); setAvailabilityError("Time slots could not load. Please try again."); setAvailabilityKey(currentAvailabilityKey); setResuming(false); } });
    return () => { active = false; };
  }, [canLoadAvailability, serviceIds, form.bookingDate, location.selectedAreaId, currentAvailabilityKey, slotAttempt, resuming]);

  useEffect(() => {
    if (cart.items.length) saveCheckoutDraft({ cartKey, form, locationMode, method, pending: pendingLogin.current });
  }, [cartKey, form, locationMode, method, cart.items.length]);

  useEffect(() => {
    const returnedFromPayment = (event) => {
      if (!event.persisted) return;
      submitting.current = false;
      setBusy(false);
      setError("Payment is not confirmed here. Retry your saved booking or check My orders if your account was debited.");
    };
    window.addEventListener("pageshow", returnedFromPayment);
    return () => window.removeEventListener("pageshow", returnedFromPayment);
  }, []);

  const done = (created) => {
    const confirmedBooking = created.at(-1);
    if (!confirmedBooking?._id) throw new Error("Booking was created but its confirmation reference is missing.");
    try {
      sessionStorage.setItem(`localpintu-booking-confirmation:${confirmedBooking._id}`, JSON.stringify(confirmedBooking));
    } catch { /* The confirmation route can still load the booking from the API. */ }
    // A cart can create several bookings. Verify and track each, not just the final confirmation.
    created.forEach(item => { getBookingById(item._id).then((booking) => { trackBookingConversion(booking); trackOpenAiAppointmentScheduled(booking); }).catch(() => {}); });
    const finalItem = cart.items.at(-1);
    navigate(bookingSuccessUrl(confirmedBooking._id, {
      category: finalItem?.categoryTitle,
      subService: finalItem?.childTitle,
      plan: finalItem?.planTitle,
    }), {
      replace: true,
      flushSync: true,
      state: { bookingCount: created.length },
    });
    clearCheckoutDraft();
    clearCheckoutPayment();
    pendingLogin.current = false;
    cart.clearCart();
  };
  const submit = async (event, resumeSaved = false) => {
    event?.preventDefault();
    if (form.customerName.trim().length < 2) { const message = "Enter your name first"; setEditingName(true); setNameError(message); toast.error(message); return; }
    if (!(resumeSaved ? detailsValid : valid) || busy || submitting.current) return;
    if (hasDriver && !(driverStartTimestamp(form.bookingDate, driverStartTime) > currentMinute())) {
      setDriverNow(currentMinute());
      return;
    }
    if (!isAuthenticated) {
      pendingLogin.current = true;
      saveCheckoutDraft({ cartKey, form, locationMode, method, pending: true });
      navigate("/login?returnTo=%2Fcheckout%3Fresume%3D1");
      return;
    }
    submitting.current = true;
    setBusy(true); setError(""); setNameError("");
    const created = [];
    const paymentKey = JSON.stringify([customer._id, cartKey, form, location.selectedAreaId, serviceAddress, pin, locationMode, method]);
    try {
      const bookingName = form.customerName.trim();
      // The booking payload already contains the entered name. Profile sync must not delay confirmation.
      if (bookingName !== customer.fullName) {
        void updateProfile({ fullName: bookingName }).then(setCustomer).catch(() => {});
      }
      if (method !== "cod") {
        const existing = readCheckoutPayment(paymentKey);
        if (existing.length) {
          const current = await Promise.all(existing.map((booking) => getBookingById(booking._id)));
          if (current.some((booking) => !booking)) throw new Error("The previous payment booking could not be loaded. Check My orders before retrying.");
          if (current.length === cart.items.length && current.every((booking) => booking.paymentStatus === "Paid")) return done(current);
          if (current.some((booking) => booking.status !== "Payment Pending" || booking.paymentStatus === "Paid")) throw new Error("This booking has already changed. Please check My orders before making another payment.");
          created.push(...current);
        }
      }
      for (const [index, item] of cart.items.entries()) {
        if (index < created.length) continue;
        const productItems = index === 0 ? { pricingItems: { planIds: [item.planId], productIds: cart.productItems.map((product) => product.productId) } } : {};
        const coordinates = locationMode === "current" && location.coordinates ? { latitude: location.coordinates.latitude, longitude: location.coordinates.longitude, capturedAt: new Date().toISOString() } : undefined;
        const createdBooking = await createBooking({ ...productItems, paymentMethod: method === "cod" ? "Cash on Service (COD)" : method === "payu" ? "PayU" : "Razorpay", stateId: location.selectedStateId, cityId: location.selectedCityId, areaId: location.selectedAreaId, applianceServiceId: item.serviceId, serviceCategoryId: item.categoryId, childServiceId: item.childId, servicePlanId: item.planId, quantity: item.quantity, bookingDate: form.bookingDate, timeSlot: isDriverItem(item) ? driverSchedules.get(item.planId).range : form.timeSlot, customerLocation: coordinates, customerLocationLink: serviceLocationLink, customer: { name: bookingName, mobileNumber: customer.mobileNumber, email: customer.email, address: serviceAddress, pincode: pin, problemDescription: `${item.planTitle} requested through checkout.` } });
        created.push({ ...createdBooking, applianceServiceId: { title: item.serviceTitle }, serviceCategoryId: { title: item.categoryTitle }, childServiceId: { title: item.childTitle }, servicePlanId: { title: item.planTitle } });
        if (method !== "cod") saveCheckoutPayment(paymentKey, created);
      }
      rememberConversionBookings(created);
      if (method === "cod") return done(created);
      const ids = created.map((booking) => booking._id);
      if (method === "payu") { const payment = await initiatePayuPayment(ids), paymentForm = document.createElement("form"); paymentForm.method = "POST"; paymentForm.action = payment.action; Object.entries(payment.fields).forEach(([name, value]) => { const input = document.createElement("input"); input.type = "hidden"; input.name = name; input.value = value; paymentForm.append(input); }); document.body.append(paymentForm); paymentForm.submit(); return; }
      const order = await createRazorpayOrder(ids); await loadRazorpay(); new window.Razorpay({ key: order.key, amount: order.amount, currency: "INR", name: "LocalPintu", order_id: order.orderId, prefill: order.prefill, handler: async (response) => { try { await verifyRazorpayPayment({ paymentId: order.paymentId, ...response }); done(created); } catch (requestError) { setError(requestError.message); } finally { submitting.current = false; setBusy(false); } }, modal: { ondismiss: () => { submitting.current = false; setBusy(false); setError("Payment was not confirmed. Your booking is awaiting payment; retry here or check My orders if your account was debited."); } } }).open();
    } catch (requestError) { if (requestError.status === 401) { pendingLogin.current = created.length === 0; saveCheckoutDraft({ cartKey, form, locationMode, method, pending: pendingLogin.current }); await logout().catch(() => {}); navigate(pendingLogin.current ? "/login?returnTo=%2Fcheckout%3Fresume%3D1" : "/login?returnTo=%2Fcheckout"); } else setError(requestError.message || "Unable to continue"); submitting.current = false; setBusy(false); }
  };

  const resumeCheckout = useEffectEvent(async () => {
    if (!resumeRef.current || !isAuthenticated || !customer || (hasRegularServices ? !canLoadAvailability : !hasResolvedArea || !form.bookingDate) || location.loadingLocation) return;
    resumeRef.current = false;
    pendingLogin.current = false;
    saveCheckoutDraft({ cartKey, form, locationMode, method, pending: false });
    if (!detailsValid) {
      setResuming(false);
      setError(hasDriver ? "Please check your saved booking times and service location before continuing." : "Your booking details are saved. Please check the selected slot and service location before continuing.");
      return;
    }
    await submit(undefined, true);
    setResuming(false);
  });
  useEffect(() => {
    const timer = window.setTimeout(() => resumeCheckout(), 0);
    return () => window.clearTimeout(timer);
  }, [pricing.settingsReady, isAuthenticated, customer, availabilityKey, currentAvailabilityKey, canLoadAvailability, location.loadingLocation, availabilityError, hasResolvedArea, form.bookingDate]);


  if (resuming) return <><Nav/><main className="commerce-page"><section className="lux-state" role="status" aria-live="polite"><FiLock/><h2>Continuing your booking</h2><p>Your selected date, time and payment method are saved. Please wait while we confirm availability.</p>{location.locationError && <><p>{location.locationError}</p><button type="button" onClick={() => { resumeRef.current = false; setResuming(false); }}>Review saved details</button></>}</section></main><Footer/></>;

  if (!cart.items.length) return <><Nav/><main className="commerce-page"><section className="lux-state"><FiCheckCircle/><h2>Your cart is empty</h2><Link className="primary-action" to="/applications">Explore services</Link></section></main><Footer/></>;
  return <><Nav/><main className="commerce-page checkout-page"><Link className="checkout-back" to="/cart"><FiArrowLeft/>Back to cart</Link><header className="commerce-hero compact"><span>Private & secure checkout</span><h1>Book with confidence</h1><p>Each service is matched with a technician qualified for that exact work.</p></header><form className="checkout-layout" onSubmit={submit} noValidate><section className="checkout-main">
    <article className="checkout-card"><div className="checkout-title"><FiUser/><div><h2>Who is this booking for?</h2><p>Your name will be saved for faster future bookings.</p></div></div><div className="checkout-fields">{editingName?<label className="wide"><span>Customer name</span><input autoComplete="name" placeholder="Enter your full name" minLength="2" maxLength="100" value={form.customerName} onChange={(event) => { setForm({ ...form, customerName: event.target.value }); if (event.target.value.trim().length >= 2) setNameError(""); }} required autoFocus={!savedCustomerName}/>{nameError ? <small className="field-error">{nameError}</small> : null}</label>:<div className="wide detected-address"><FiCheckCircle/><div><strong>{form.customerName}</strong><p>Saved customer name</p></div><button type="button" onClick={()=>setEditingName(true)}><FiEdit3/> Edit</button></div>}</div></article>
    <article className="checkout-card checkout-location-card">
      <div className="checkout-title"><FiMapPin/><div><h2>Choose your service location</h2><p>Step 1: Select how to set your location. Then confirm your exact address.</p></div></div>
      <div className="location-mode-options" role="group" aria-label="Choose how to set your service location">
        <div className="current-location-option">
          <button type="button" aria-pressed={locationMode === "current"} className={locationMode === "current" ? "active" : ""} disabled={location.loadingLocation} onClick={detectCurrentLocation}><FiNavigation/><span><strong>Use current location</strong><small>Detect service area with GPS</small></span><em aria-hidden="true">{locationMode === "current" ? "\u2713" : ""}</em></button>
          {locationMode === "current" && (location.loadingLocation || currentLocationDetected) && <div className="current-location-feedback" role="status" aria-live="polite">
            {location.loadingLocation ? <span className="current-location-detecting"><span className="location-confirm-loading" aria-hidden="true"><i/><i/><i/></span>Detecting location...</span>
              : currentLocationDetected ? <span className="current-location-success"><FiCheckCircle aria-hidden="true"/>Your current location detected</span>
                : null}
          </div>}
        </div>
        <button type="button" aria-pressed={locationMode === "manual"} className={locationMode === "manual" ? "active" : ""} onClick={() => setLocationMode("manual")}><FiEdit3/><span><strong>Enter address manually</strong><small>Choose state and city, then enter your address and pincode</small></span><em aria-hidden="true">{locationMode === "manual" ? "✓" : ""}</em></button>
      </div>
      <div className="location-mode-content" key={locationMode}>
        {locationMode === "manual" ? <><div className="location-mode-step"><span>STEP 2</span><div><strong>Add your service address</strong><small>Select your state and city, then enter the pincode and complete service address.</small></div></div><LocationPicker address={form.address} onAddressChange={(address) => setForm((current) => ({ ...current, address }))} requireAddress hideDetection confirmLabel="Confirm address"/></>
          : location.coordinates ? <><div className="location-mode-step"><span>STEP 2</span><div><strong>Confirm the exact address</strong><small>GPS found your area. You can optionally add house or street details.</small></div></div><label className="location-address-field"><span>House/flat, building, street and landmark (optional)</span><textarea placeholder="Enter house number, street and landmark" value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}/></label></>
            : <div className="current-location-guidance" role={location.locationError ? "alert" : "status"} aria-live="polite"><FiNavigation aria-hidden="true"/><div><strong>{locationPermissionBlocked ? "Location access is turned off" : location.locationError ? "We couldn't detect your location" : "Allow location access to use your current location"}</strong><p>{locationPermissionBlocked ? "Enable Location for this site in your browser settings, then try again. You can also choose manual address entry." : location.locationError || "Your browser will ask for permission when you continue. Your location helps us fill in the service address."}</p>{!location.loadingLocation && <button type="button" onClick={detectCurrentLocation}>{locationPermissionBlocked || location.locationError ? "Try again" : "Allow location access"}</button>}</div></div>}
      </div>
    </article>
    <article className={`checkout-card checkout-visit-card${hasDriver ? " driver-schedule" : ""}`}>
    <div className="checkout-title"><FiCalendar/><div>
      <h2>{hasDriver ? "Schedule your driver" : "Choose your visit"}</h2>
      <p>{hasDriver && !hasRegularServices ? "Choose your date, start time and booking duration." : "Choose an upcoming slot. Availability is confirmed when you book."}</p>
    </div></div><div className="checkout-fields">
    {hasDriver ? <div className="driver-picker">
      <label className="driver-date"><span><FiCalendar/> Booking date</span>
        <input type="date" min={todayIST} value={form.bookingDate} onChange={changeBookingDate} required/>
      </label>
      {form.bookingDate && <DriverTimeField key={form.bookingDate} label="Driver start time" value={driverStartTime}
        earliest={earliestDriverTime} popupRef={driverTimePopupRef}
        onChange={(value) => setForm({ ...form, driverStartTime: value })} />}
    </div> : <label><span><FiCalendar/> Date</span>
      <input type="date" min={new Date().toISOString().slice(0, 10)} value={form.bookingDate} onChange={changeBookingDate} required/>
    </label>}{hasRegularServices && <label><span><FiClock/>{hasDriver ? "Time slot for other services" : "Time"}</span><select disabled={!canLoadAvailability || !currentSlots.length} value={form.timeSlot} onChange={(event) => setForm({ ...form, timeSlot: event.target.value })} required><option value="">Select a time slot</option>{visibleSlots.map((slot) => { const row = currentSlots.find((item) => item.timeSlot === slot); return <option key={slot} value={slot} disabled={!row?.available}>{slot}{row?.available === false ? " — Fully booked" : ""}</option>; })}</select>{availabilityError && !slotSettings && availabilityKey === currentAvailabilityKey && <span role="alert">{availabilityError} <button type="button" onClick={() => { setAvailabilityKey(""); setAvailabilityError(""); setSlotAttempt(value => value + 1); }}>Retry slots</button></span>}{canLoadAvailability && availabilityKey === currentAvailabilityKey && !availabilityError && !visibleSlots.length && <small>No upcoming slots for this date. Choose another date.</small>}</label>}{hasDriver && <>
      {driverItems.map((item) => {
        const { includedHours, minHours, maxHours, hours, endTime, overnight } = driverSchedules.get(item.planId);
        const additionalHours = hours - includedHours;
        const setHours = (value) => setForm({
          ...form,
          driverHoursByPlan: { ...form.driverHoursByPlan, [item.planId]: value },
        });
        return <div className="driver-duration" key={item.planId}>
          <div className="driver-duration-header">
            <div><h3>{item.planTitle}</h3><p>{includedHours ? `${includedHours} hours included` : "Per-day rate"}</p></div>
            <output htmlFor={`driver-duration-${item.planId}`}><strong>{hours}</strong> hours</output>
          </div>
          <div className="driver-duration-controls">
            <button type="button" aria-label={`Remove one hour from ${item.planTitle}`} disabled={hours <= minHours} onClick={() => setHours(hours - 1)}><FiMinus /></button>
            <DriverDurationSlider id={`driver-duration-${item.planId}`} planTitle={item.planTitle}
              min={minHours} max={maxHours} hours={hours} onChange={setHours} />
            <button type="button" aria-label={`Add one hour to ${item.planTitle}`} disabled={hours >= maxHours} onClick={() => setHours(hours + 1)}><FiPlus /></button>
          </div>
          <div className="driver-duration-summary">
            <div><span>Ends at (IST)</span><strong>{endTime ? `${formatBookingTime(endTime)}${overnight ? " (next day)" : ""}` : "Select start time"}</strong></div>
            {Boolean(includedHours) && <div><span>Extra charge</span><strong>{money(additionalHours * 100 * Math.max(1, Number(item.quantity || 1)))}</strong></div>}
          </div>
        </div>;
      })}
    </>}</div>{hasDriver && <>
      {driverStartTime && !driverStartIsFuture && <p className="checkout-error" role="alert">Choose a start time in the future.</p>}
      {driverItems.some(includedDriverHours) && <p className="driver-overtime-note">{'Additional hours are charged at \u20B9100 per hour.'}</p>}
    </>}</article>
    {error && <p className="checkout-error">{error}</p>}</section><aside className="price-card checkout-summary"><span>Your order</span>{cart.items.map((item) => <div className="checkout-line" key={item.planId}><p>{item.planTitle}<small>{item.childTitle}</small></p><strong>{pricing.settingsReady ? money(pricing.pricingDisplayMode === "total_only" ? calculatePricing({serviceSubtotal: item.offerPrice ?? item.price ?? 0, platformFee: item.platformFee ?? 5, settings: pricing.settings}).totalAmount : (item.offerPrice ?? item.price)) : Number.isFinite(item.customerPrice) ? money(item.customerPrice) : "?"}</strong></div>)}{extraDriverCharge > 0 && <div className="checkout-line"><p>Additional driver hours</p><strong>{money(extraDriverCharge)}</strong></div>}<CheckoutPaymentOptions method={method} onChange={setMethod}/>{pricing.settingsReady && pricing.pricingDisplayMode !== "total_only" && <><div className="price-row"><p>Service charges</p><strong>{money(pricing.subtotal)}</strong></div>{pricing.platformFee > 0 && <div className="price-row"><p>Platform fee</p><strong>{money(pricing.platformFee)}</strong></div>}<div className="price-row"><p>GST ({pricing.gstPercentage}%)</p><strong>{money(pricing.gstAmount)}</strong></div></>}<div className="grand-total"><p>{method === "cod" ? "Pay at visit" : "Total payable"}</p><strong>{pricing.settingsReady ? money(pricing.totalAmount) : cart.items.every(item => Number.isFinite(item.customerPrice)) && !cart.productItems.length ? money(cart.items.reduce((sum,item)=>sum+item.customerPrice*Math.max(1,Number(item.quantity||1)),extraDriverCharge)) : "Calculated at confirmation"}</strong></div>{pricing.settingsReady && pricing.pricingDisplayMode === "total_only" && <div className="included"><FiCheckCircle/> GST included in total payable</div>}<button className="primary-action" disabled={busy || (!valid && form.customerName.trim().length >= 2)}><FiLock/>{busy ? "Please wait…" : method === "cod" ? "Confirm booking" : `Pay with ${method === "payu" ? "PayU" : "Razorpay"}`}</button><small className="secure-copy">No card, UPI PIN or bank details are stored by LocalPintu.</small></aside></form></main><Footer/></>;
}
