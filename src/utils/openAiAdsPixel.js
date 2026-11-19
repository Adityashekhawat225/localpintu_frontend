import { isSuccessfulBooking } from "./googleAdsConversion.js";

const PIXEL_BOOKING_KEY = "localpintu-openai-appointment-scheduled";

export function trackOpenAiAppointmentScheduled(booking, browser = typeof window === "undefined" ? null : window) {
  if (!browser || !isSuccessfulBooking(booking) || typeof browser.oaiq !== "function") return false;
  const bookingId = String(booking._id);
  const eventId = `appointment_scheduled_${bookingId}`;
  const storageKey = `${PIXEL_BOOKING_KEY}:${bookingId}`;

  browser.__localpintuOpenAiSent ||= new Set();
  if (browser.__localpintuOpenAiSent.has(eventId)) return false;
  try {
    if (browser.localStorage.getItem(storageKey)) return false;
    // Write before dispatch so repeated responses and remounts cannot race this event.
    browser.localStorage.setItem(storageKey, "1");
  } catch {
    // Keep an in-memory guard when browser storage is blocked or unavailable.
  }
  browser.__localpintuOpenAiSent.add(eventId);
  browser.oaiq("measure", "appointment_scheduled", { type: "customer_action" }, { event_id: eventId });
  return true;
}
