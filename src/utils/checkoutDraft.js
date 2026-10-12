const KEY = "localpintu-checkout-draft-v1";
export const checkoutCartKey = (items, products) => JSON.stringify([
  items.map(item => [item.planId, item.quantity || 1]),
  products.map(item => item.productId),
]);
export function readCheckoutDraft(cartKey) {
  try {
    const draft = JSON.parse(sessionStorage.getItem(KEY));
    return draft?.cartKey === cartKey && Date.now() - draft.savedAt < 12 * 60 * 60 * 1000 ? draft : null;
  } catch { return null; }
}
export function saveCheckoutDraft(draft) {
  try {
    const serviceLocation = JSON.parse(localStorage.getItem("localpintu-location")) || readCheckoutDraft(draft.cartKey)?.serviceLocation;
    sessionStorage.setItem(KEY, JSON.stringify({ ...draft, serviceLocation, savedAt: Date.now() }));
  } catch { /* In-memory checkout remains available. */ }
}
export function pendingCheckoutLocation(ownerKey) {
  if (!ownerKey) return null;
  try {
    const cartKey = checkoutCartKey(JSON.parse(localStorage.getItem("localpintu-cart-v1") || "[]"), JSON.parse(localStorage.getItem("localpintu-product-cart-v1") || "[]"));
    const draft = readCheckoutDraft(cartKey);
    return draft?.pending && draft.serviceLocation ? { ...draft.serviceLocation, ownerKey } : null;
  } catch { return null; }
}
export function clearCheckoutDraft() {
  try { sessionStorage.removeItem(KEY); } catch { /* Storage may be unavailable. */ }
}

const PAYMENT_KEY = "localpintu-checkout-payment-v1";
export function readCheckoutPayment(key) {
  try {
    const attempt = JSON.parse(sessionStorage.getItem(PAYMENT_KEY));
    return attempt?.key === key && Array.isArray(attempt.bookings) ? attempt.bookings : [];
  } catch { return []; }
}
export function saveCheckoutPayment(key, bookings) {
  try { sessionStorage.setItem(PAYMENT_KEY, JSON.stringify({ key, bookings })); } catch { /* Current checkout remains available. */ }
}
export function clearCheckoutPayment() {
  try { sessionStorage.removeItem(PAYMENT_KEY); } catch { /* Storage may be unavailable. */ }
}
