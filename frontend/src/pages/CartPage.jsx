import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Minus, Plus, Trash } from "@phosphor-icons/react";
import { PageMeta } from "../components/SiteShell.jsx";
import { useCart } from "../context/CartContext.jsx";
import { cartSubtotal } from "../lib/cart.js";
import { formatPrice } from "../lib/catalog.js";

export default function CartPage() {
  const { lines, warning, updateQuantity, removeProduct } = useCart();
  const subtotal = cartSubtotal(lines);
  const blockedLines = lines.filter(
    ({ product }) => product.price === null || product.stockStatus !== "in-stock",
  );
  const canCheckout = lines.length > 0 && blockedLines.length === 0;
  const itemCount = lines.reduce((count, line) => count + line.quantity, 0);

  return (
    <>
      <PageMeta
        title="Your cart"
        description="Review your Urban Tech accessories before checkout."
      />
      <main className="page-width commerce-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span><span>Your cart</span>
        </nav>
        <header className="commerce-heading">
          <div>
            <h1>Your cart</h1>
            <p>{lines.length === 0 ? "Your cart is empty." : `${itemCount} ${itemCount === 1 ? "item" : "items"}`}</p>
          </div>
          <Link className="text-link" to="/shop"><ArrowLeft size={17} /> Continue shopping</Link>
        </header>

        {warning && <p className="cart-warning" role="status">{warning}</p>}

        {lines.length === 0 ? (
          <section className="cart-empty">
            <h2>Nothing in your cart yet</h2>
            <p>Add products with confirmed prices to prepare an order.</p>
            <Link className="button button-dark" to="/shop">Browse accessories <ArrowRight size={17} /></Link>
          </section>
        ) : (
          <div className="cart-layout">
            <section className="cart-lines" aria-label="Cart items">
              {lines.map(({ product, quantity, lineTotal }) => {
                const isBlocked = product.price === null || product.stockStatus !== "in-stock";
                return (
                  <article className="cart-line" key={product.slug}>
                    <Link className="cart-line-image" to={`/product/${product.slug}/`} aria-label={product.name}>
                      <img src={product.image} alt="" width="180" height="180" />
                    </Link>
                    <div className="cart-line-info">
                      <p className="product-category">{product.categoryLabel}</p>
                      <h2><Link to={`/product/${product.slug}/`}>{product.name}</Link></h2>
                      <p className="cart-line-price">{formatPrice(product.price)}</p>
                      {isBlocked && (
                        <p className="cart-line-warning">
                          {product.price === null ? "Price needs confirmation. Remove this item and order through WhatsApp." : "This item is out of stock. Remove it to continue."}
                        </p>
                      )}
                      <div className="cart-line-controls">
                        <div className="quantity-control" role="group" aria-label={`Quantity for ${product.name}`}>
                          <button
                            type="button"
                            aria-label={`Decrease ${product.name} quantity`}
                            disabled={quantity <= 1}
                            onClick={() => updateQuantity(product.slug, quantity - 1)}
                          >
                            <Minus size={15} />
                          </button>
                          <span aria-live="polite">{quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${product.name} quantity`}
                            onClick={() => updateQuantity(product.slug, quantity + 1)}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="remove-cart-line"
                          onClick={() => removeProduct(product.slug)}
                        >
                          <Trash size={16} /> Remove
                        </button>
                      </div>
                    </div>
                    <p className="cart-line-total">{lineTotal === null ? "Price on request" : formatPrice(lineTotal)}</p>
                  </article>
                );
              })}
            </section>

            <aside className="order-summary" aria-label="Order summary">
              <h2>Order summary</h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <strong>Confirmed before payment</strong>
              </div>
              <p className="summary-note">The shop will confirm delivery availability and its fee before you pay.</p>
              {canCheckout ? (
                <Link className="button button-dark checkout-link" to="/checkout">
                  Continue to checkout <ArrowRight size={17} />
                </Link>
              ) : (
                <button type="button" className="button button-dark checkout-link" disabled>
                  Resolve cart items to continue
                </button>
              )}
              {blockedLines.length > 0 && (
                <p className="summary-blocked" role="status">
                  Remove items with unconfirmed prices or unavailable stock before checkout.
                </p>
              )}
              <p className="payment-note">M-Pesa checkout is being prepared. No payment is taken on this page.</p>
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
