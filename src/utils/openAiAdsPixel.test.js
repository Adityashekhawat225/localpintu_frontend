import test from "node:test";
import assert from "node:assert/strict";
import { trackOpenAiAppointmentScheduled } from "./openAiAdsPixel.js";

const makeBrowser = (storage = new Map()) => ({
  localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
  oaiqCalls: [],
  oaiq(...args) { this.oaiqCalls.push(args); },
});

const confirmed = { _id: "booking-123", bookingNumber: "LPB-123", status: "Confirmed", paymentStatus: "Paid", paymentMethod: "Razorpay" };

test("one confirmed booking sends the supported appointment event once across reloads", () => {
  const storage = new Map();
  const firstPage = makeBrowser(storage);
  assert.equal(trackOpenAiAppointmentScheduled(confirmed, firstPage), true);
  assert.deepEqual(firstPage.oaiqCalls, [["measure", "appointment_scheduled", { type: "customer_action" }, { event_id: "appointment_scheduled_booking-123" }]]);
  assert.equal(trackOpenAiAppointmentScheduled(confirmed, firstPage), false);
  const reloadedPage = makeBrowser(storage);
  assert.equal(trackOpenAiAppointmentScheduled(confirmed, reloadedPage), false);
  assert.equal(reloadedPage.oaiqCalls.length, 0);
});

test("failed and pending online bookings do not send conversions", () => {
  const browser = makeBrowser();
  assert.equal(trackOpenAiAppointmentScheduled({ ...confirmed, status: "Cancelled" }, browser), false);
  assert.equal(trackOpenAiAppointmentScheduled({ ...confirmed, paymentStatus: "Pending", paymentMethod: "Razorpay" }, browser), false);
  assert.equal(browser.oaiqCalls.length, 0);
});

test("confirmed cash bookings qualify and no customer fields enter the event", () => {
  const browser = makeBrowser();
  assert.equal(trackOpenAiAppointmentScheduled({ ...confirmed, paymentStatus: "Cash Due", paymentMethod: "Cash on Service (COD)" }, browser), true);
  const serializedEvent = JSON.stringify(browser.oaiqCalls[0]);
  assert.equal(serializedEvent.includes("customer_action"), true);
  assert.equal(serializedEvent.includes("name"), false);
  assert.equal(serializedEvent.includes("mobileNumber"), false);
  assert.equal(serializedEvent.includes("address"), false);
});

test("event can still be queued when persistent storage is unavailable", () => {
  const browser = makeBrowser();
  browser.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.equal(trackOpenAiAppointmentScheduled(confirmed, browser), true);
  assert.equal(trackOpenAiAppointmentScheduled(confirmed, browser), false);
  assert.equal(browser.oaiqCalls.length, 1);
});
