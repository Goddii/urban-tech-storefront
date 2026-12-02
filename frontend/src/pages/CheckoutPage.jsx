import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChatCircleText, LockKey, Wallet } from "@phosphor-icons/react";
import { PageMeta } from "../components/SiteShell.jsx";
import { useCart } from "../context/CartContext.jsx";
import { cartSubtotal } from "../lib/cart.js";
import { checkoutWhatsAppUrl, formatPrice, normalizeKenyanPhoneNumber } from "../lib/catalog.js";

const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || "";
const emptyCustomer = { name: "", phone: "", county: "", town: "", landmark: "" };

export default function CheckoutPage() {
  const { lines } = useCart();
  const [customer, setCustomer] = useState(emptyCustomer);
  const [error, setError] = useState("");
  const blocked = lines.some(
    ({ product }) => product.price === null || product.stockStatus !== "in-stock",
  );

  if (lines.length === 0 || blocked) return <Navigate to="/cart" replace />;

  const subtotal = cartSubtotal(lines);

  function updateField(event) {
    setCustomer((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  function sendOrderToWhatsApp(event) {
    event.preventDefault();
    if (!normalizeKenyanPhoneNumber(customer.phone)) {
      setError("Enter a valid Kenyan mobile number, such as 0712 345 678.");
      return;
    }

    const url = checkoutWhatsAppUrl(lines, customer, whatsappNumber);
    if (!url) {
      setError("WhatsApp ordering is not configured for this shop yet. Please try again later.");
      return;
    }

    window.location.assign(url);
  }

  return (
    <>
      <PageMeta
        title="Checkout"
        description="Enter delivery details and review your Urban Tech order."
      />
      <main className="page-width commerce-page checkout-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span>
          <Link to="/cart">Your cart</Link><span aria-hidden="true">/</span><span>Checkout</span>
        </nav>
        <header className="commerce-heading">
          <div>
            <h1>Checkout</h1>
            <p>Share your delivery details and confirm your order with the shop.</p>
          </div>
          <Link className="text-link" to="/cart"><ArrowLeft size={17} /> Back to cart</Link>
        </header>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={sendOrderToWhatsApp}>
            <section className="checkout-section">
              <h2>Delivery details</h2>
              <div className="checkout-fields">
                <label className="checkout-field checkout-field-wide">
                  <span>Full name</span>
                  <input
                    autoComplete="name"
                    name="name"
                    required
                    value={customer.name}
                    onChange={updateField}
                  />
                </label>
                <label className="checkout-field">
                  <span>Mobile number</span>
                  <input
                    autoComplete="tel"
                    inputMode="tel"
                    name="phone"
                    placeholder="0712 345 678"
                    title="Use a Kenyan mobile number such as 0712 345 678 or +254 712 345 678"
                    required
                    value={customer.phone}
                    onChange={updateField}
                  />
                </label>
                <label className="checkout-field">
                  <span>County</span>
                  <input
                    autoComplete="address-level1"
                    name="county"
                    required
                    value={customer.county}
                    onChange={updateField}
                  />
                </label>
                <label className="checkout-field">
                  <span>Town or area</span>
                  <input
                    autoComplete="address-level2"
                    name="town"
                    required
                    value={customer.town}
                    onChange={updateField}
                  />
                </label>
                <label className="checkout-field checkout-field-wide">
                  <span>Street, building or delivery landmark</span>
                  <input
                    autoComplete="street-address"
                    name="landmark"
                    required
                    value={customer.landmark}
                    onChange={updateField}
                  />
                </label>
              </div>
            </section>

            <section className="checkout-section payment-method-section">
              <h2>Payment method</h2>
              <div className="payment-method payment-method-disabled" aria-disabled="true">
                <span className="payment-method-icon"><Wallet size={21} /></span>
                <span className="payment-method-copy">
                  <strong>M-Pesa STK Push</strong>
                  <span>Pay securely from your phone when Daraja is connected.</span>
                </span>
                <span className="payment-coming-soon">Coming soon</span>
              </div>
              <p className="payment-note">
                M-Pesa is not connected yet. No payment will be requested or taken online.
              </p>
            </section>

            {error && <p className="checkout-error" role="alert">{error}</p>}
            <button type="submit" className="button button-whatsapp checkout-submit">
              <ChatCircleText size={19} /> Send details on WhatsApp
            </button>
            <p className="checkout-privacy">
              <LockKey size={15} /> Your details are shared with the shop only when you continue to WhatsApp.
            </p>
          </form>

          <aside className="order-summary checkout-summary" aria-label="Order summary">
            <h2>Your order</h2>
            <div className="checkout-order-lines">
              {lines.map(({ product, quantity, lineTotal }) => (
                <div className="checkout-order-line" key={product.slug}>
                  <img src={product.image} alt="" width="64" height="64" />
                  <div>
                    <strong>{product.name}</strong>
                    <span>Qty {quantity}</span>
                  </div>
                  <strong>{formatPrice(lineTotal)}</strong>
                </div>
              ))}
            </div>
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <strong>Confirmed before payment</strong>
            </div>
            <p className="summary-note">The shop will confirm delivery availability and its fee before you pay.</p>
            <p className="checkout-no-payment">This does not place an online order or charge you. The shop confirms your order in WhatsApp.</p>
            <Link className="text-link checkout-edit-link" to="/cart">Edit cart <ArrowRight size={16} /></Link>
          </aside>
        </div>
      </main>
    </>
  );
}
