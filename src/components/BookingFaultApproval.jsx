import { useEffect, useState } from "react";
import { getFaultApproval, declineFaultApproval } from "../services/api";
const money = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(value || 0));
export default function BookingFaultApproval({ bookingId }) {
  const [data, setData] = useState(null), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    let alive = true;
    const load = () => getFaultApproval(bookingId).then(value => { if (alive) { setData(value); setError(""); } }).catch(() => { if (alive) setError("Could not refresh fault approval. Please refresh this booking."); });
    load(); const poll = setInterval(load, 10000); const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => { alive = false; clearInterval(poll); clearInterval(timer); };
  }, [bookingId]);
  const approval = data?.approval;
  if (!approval?.status) return error ? <p role="alert">{error}</p> : null;
  const remaining = Math.max(0, Math.ceil((new Date(approval.expiresAt).getTime() - now) / 1000));
  const decline = async () => {
    setBusy(true); setError("");
    try { await declineFaultApproval(bookingId, approval.item.requestId); setData(await getFaultApproval(bookingId)); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return <section className="booking-fault-approval" aria-label="Additional work approval">
    <h2>Additional work: {approval.status === "Pending" ? "Your approval needed" : approval.status}</h2>
    <p>{approval.item.faultDescription}</p><p>{approval.item.name} × {approval.item.quantity} · {approval.item.workType}</p>
    <p>Additional work before GST: <strong>{money(approval.item.price * approval.item.quantity)}</strong></p>
    <p>Revised bill total including applicable charges: <strong>{money(approval.paymentSummary.totalAmount)}</strong></p>
    {error && <p role="alert">{error}</p>}
    {approval.status === "Pending" && <>
      <p>Share this OTP with your technician only if you approve the fault and estimate above. The extra charge is added only after the OTP is verified.</p>
      {data.otp && remaining > 0 && !error ? <p><strong className="fault-approval-code">{data.otp}</strong><small> Expires in {Math.floor(remaining / 60)}m {remaining % 60}s</small></p> : <p>Ask your technician to request a new approval OTP.</p>}
      <button type="button" disabled={busy} onClick={decline}>{busy ? "Declining…" : "Decline this estimate"}</button>
    </>}
    {approval.status === "Approved" && <p>Your approval has been verified. This work is included in your bill.</p>}
    {approval.status === "Declined" && <p>This estimate was declined. No extra charge was added for it.</p>}
  </section>;
}
