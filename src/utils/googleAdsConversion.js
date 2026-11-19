export const GOOGLE_ADS_DESTINATION = 'AW-10929634653/YA5JCIrHtZwaEN3609so';
export function isSuccessfulBooking(booking) {
 if (!booking?._id || !['Pending','Confirmed','Assigned','In Progress','Paused','Waiting For OTP Verification','Completed'].includes(booking.status)) return false;
 if (booking.paymentStatus === 'Paid') return true;
 return /cash|cod/i.test(booking.paymentMethod || '') && booking.paymentStatus === 'Cash Due';
}
// Call only with a fresh authenticated booking API response, never a URL or browser draft.
export function trackBookingConversion(booking, browser = typeof window === 'undefined' ? null : window) {
 if (!browser || !['localpintu.com','www.localpintu.com'].includes(browser.location.hostname) || !isSuccessfulBooking(booking) || typeof browser.gtag !== 'function') return false;
 const transactionId=String(booking.bookingNumber || booking._id);
 const key=`localpintu-google-ads:${GOOGLE_ADS_DESTINATION}:${transactionId}`;
 browser.__localpintuAdsSent ||= new Set();
 if(browser.__localpintuAdsSent.has(key))return false;
 try { if(browser.localStorage.getItem(key))return false; } catch { /* Storage is optional; Google's transaction ID also deduplicates. */ }
 browser.gtag('event','conversion',{send_to:GOOGLE_ADS_DESTINATION,value:1.0,currency:'INR',transaction_id:transactionId});
 browser.__localpintuAdsSent.add(key);
 try {browser.localStorage.setItem(key,'1');} catch { /* Tracking must never block booking. */ }
 return true;
}

const PENDING_KEY='localpintu-ads-pending-bookings';
export function rememberConversionBookings(bookings) {
 try { sessionStorage.setItem(PENDING_KEY,JSON.stringify({ids:bookings.map(b=>String(b._id)),at:Date.now()})); } catch { /* Optional return-from-payment recovery. */ }
}
export function trackPendingConversions(bookings, onConfirmedBooking) {
 try {
  const pending=JSON.parse(sessionStorage.getItem(PENDING_KEY)||'null');
  if(!Array.isArray(pending?.ids)||Date.now()-pending.at>86400000)return;
  for(const booking of bookings)if(pending.ids.includes(String(booking._id))){trackBookingConversion(booking);onConfirmedBooking?.(booking);}
 } catch { /* Analytics must not interfere with orders. */ }
}
