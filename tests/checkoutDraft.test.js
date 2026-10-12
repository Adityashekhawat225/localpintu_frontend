import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { checkoutCartKey, readCheckoutDraft, saveCheckoutDraft, pendingCheckoutLocation, clearCheckoutDraft, readCheckoutPayment, saveCheckoutPayment, clearCheckoutPayment } from '../src/utils/checkoutDraft.js';

const storage = () => {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
};
const items = [{ planId: 'plan', quantity: 1 }];
const cartKey = checkoutCartKey(items, []);
test('payment retries reuse only the matching customer and checkout, then clear on success', () => {
  globalThis.sessionStorage = storage();
  const bookings = [{ _id: 'pending-booking' }];
  saveCheckoutPayment('customer-a-checkout', bookings);
  assert.deepEqual(readCheckoutPayment('customer-a-checkout'), bookings);
  assert.deepEqual(readCheckoutPayment('customer-b-checkout'), []);
  clearCheckoutPayment();
  assert.deepEqual(readCheckoutPayment('customer-a-checkout'), []);
});
beforeEach(() => {
  globalThis.sessionStorage = storage();
  globalThis.localStorage = storage();
  localStorage.setItem('localpintu-cart-v1', JSON.stringify(items));
});
test('restores checkout selections only for the same cart', () => {
  const form = { bookingDate: '2026-10-20', timeSlot: '10:00 AM - 12:00 PM', address: 'House 42' };
  saveCheckoutDraft({ cartKey, form, method: 'cod', pending: true });
  assert.deepEqual(readCheckoutDraft(cartKey).form, form);
  assert.equal(readCheckoutDraft(checkoutCartKey([{ planId: 'other' }], [])), null);
  assert.equal(readCheckoutDraft(checkoutCartKey([{ planId: 'plan', quantity: 2 }], [])), null);
});
test('preserves service location across logout and transfers it only for pending checkout', () => {
  localStorage.setItem('localpintu-location', JSON.stringify({ version: 9, ownerKey: '', area: { _id: 'area' } }));
  saveCheckoutDraft({ cartKey, pending: true });
  localStorage.removeItem('localpintu-location');
  saveCheckoutDraft({ cartKey, pending: true });
  assert.equal(pendingCheckoutLocation('customer').area._id, 'area');
  assert.equal(pendingCheckoutLocation('customer').ownerKey, 'customer');
  assert.equal(pendingCheckoutLocation(''), null);
  saveCheckoutDraft({ cartKey, pending: false });
  assert.equal(pendingCheckoutLocation('customer'), null);
});
test('rejects expired or malformed drafts and clears completed checkout', () => {
  sessionStorage.setItem('localpintu-checkout-draft-v1', JSON.stringify({ cartKey, savedAt: Date.now() - 13 * 3600000 }));
  assert.equal(readCheckoutDraft(cartKey), null);
  sessionStorage.setItem('localpintu-checkout-draft-v1', '{');
  assert.equal(readCheckoutDraft(cartKey), null);
  saveCheckoutDraft({ cartKey, pending: true });
  clearCheckoutDraft();
  assert.equal(readCheckoutDraft(cartKey), null);
});
