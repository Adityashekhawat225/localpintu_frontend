import { useState } from "react";
import { FiShield, FiSmartphone } from "react-icons/fi";

export default function CheckoutPaymentOptions({ method, onChange }) {
  const [gateway, setGateway] = useState(method === "payu" ? "payu" : "razorpay");
  const online = method !== "cod";
  return <div className="payment-luxury">
    <div className="payment-luxury__head"><FiShield/><div><strong>Choose payment</strong><small>Choose online payment or cash at your visit</small></div></div>
    <button type="button" aria-pressed={online} aria-expanded={online} onClick={() => onChange(gateway)} className={`payment-option ${online ? "selected" : ""}`}><FiSmartphone/><span><strong>Online</strong><small>UPI, cards or netbanking</small></span></button>
    <button type="button" aria-pressed={!online} onClick={() => onChange("cod")} className={`payment-option ${!online ? "selected" : ""}`}><FiSmartphone/><span><strong>Cash on Service</strong><small>Pay after the professional arrives</small></span></button>
    {online && <div role="group" aria-label="Choose online payment gateway">{[["razorpay", "Razorpay"], ["payu", "PayU"]].map(([id, title]) => <button type="button" key={id} aria-pressed={method === id} className={`payment-option ${method === id ? "selected" : ""}`} onClick={() => { setGateway(id); onChange(id); }}><FiShield/><span><strong>{title}</strong><small>UPI, cards or netbanking</small></span></button>)}</div>}
  </div>;
}
