import { useState } from "react";
import { FiCheck, FiCreditCard, FiShield, FiSmartphone } from "react-icons/fi";
import "../styles/checkoutPayment.css";

export default function CheckoutPaymentOptions({ method, onChange }) {
  const [gateway, setGateway] = useState(method === "payu" ? "payu" : "razorpay");
  const online = method !== "cod";
  return <section className="checkout-payment" aria-label="Payment method">
    <header className="checkout-payment__heading"><strong>How would you like to pay?</strong><small>Select one payment method</small></header>
    <div className="checkout-payment__methods" role="group" aria-label="Payment type">
      <button type="button" aria-pressed={online} aria-expanded={online} onClick={() => onChange(gateway)} className={`payment-option checkout-payment__method ${online ? "selected" : ""}`}><FiSmartphone aria-hidden="true"/><span><strong>Online</strong><small>UPI, card or netbanking</small></span><i aria-hidden="true">{online && <FiCheck/>}</i></button>
      <button type="button" aria-pressed={!online} onClick={() => onChange("cod")} className={`payment-option checkout-payment__method ${!online ? "selected" : ""}`}><FiCreditCard aria-hidden="true"/><span><strong>Cash on Service</strong><small>Pay when the professional arrives</small></span><i aria-hidden="true">{!online && <FiCheck/>}</i></button>
    </div>
    {online ? <section className="checkout-payment__gateways" aria-label="Online payment options"><header><strong>Pay online with</strong><small>Choose a secure payment provider</small></header><div className="checkout-payment__providers" role="group" aria-label="Choose online payment gateway">{[["razorpay", "Razorpay"], ["payu", "PayU"]].map(([id, title]) => <button type="button" key={id} aria-pressed={method === id} className={`payment-option checkout-payment__provider ${method === id ? "selected" : ""}`} onClick={() => { setGateway(id); onChange(id); }}><strong>{title}</strong><i aria-hidden="true">{method === id && <FiCheck/>}</i></button>)}</div><p><FiShield aria-hidden="true"/>You will continue securely with {method === "payu" ? "PayU" : "Razorpay"}.</p></section> : <p className="checkout-payment__cash-note"><FiCheck aria-hidden="true"/>No online payment needed.</p>}
  </section>;
}
