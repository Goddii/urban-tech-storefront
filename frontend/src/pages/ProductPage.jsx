import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ChatCircleText, ShieldCheck, ShoppingBag, Truck } from "@phosphor-icons/react";
import ProductCard from "../components/ProductCard.jsx";
import { PageMeta } from "../components/SiteShell.jsx";
import { useCart } from "../context/CartContext.jsx";
import { products } from "../data/products.js";
import { formatPrice, whatsappOrderUrl } from "../lib/catalog.js";

const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || "";

export default function ProductPage() {
  const { slug } = useParams();
  const product = products.find((item) => item.slug === slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showSetupHelp, setShowSetupHelp] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const { addProduct } = useCart();

  if (!product) {
    return (
      <main className="page-width not-found">
        <h1>Product not found</h1>
        <p>This product may have been removed or the link may be incorrect.</p>
        <Link className="button button-dark" to="/shop"><ArrowLeft size={17} /> Browse products</Link>
      </main>
    );
  }

  const pageUrl = typeof window === "undefined" ? "" : window.location.href;
  const orderUrl = whatsappOrderUrl(product, pageUrl, whatsappNumber);
  const canOrder = Boolean(orderUrl) && product.stockStatus === "in-stock";
  const related = products
    .filter((item) => item.slug !== product.slug && item.category === product.category)
    .slice(0, 4);

  return (
    <>
      <PageMeta
        title={product.name}
        description={product.description}
        image={product.image}
        product
      />
      <main className="page-width product-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span>
          <Link to={`/shop?category=${product.category}`}>{product.categoryLabel}</Link>
          <span aria-hidden="true">/</span><span>{product.name}</span>
        </nav>

        <div className="product-layout">
          <div className="product-gallery">
            <div className="product-main-image">
              <img
                src={product.gallery[selectedImage]}
                alt={selectedImage === 0 ? `${product.name} product photo` : `${product.name} product flyer`}
                width="900"
                height="900"
                fetchpriority="high"
                decoding="async"
              />
              <span className={`stock-label ${product.stockStatus === "in-stock" ? "stock-available" : "stock-unavailable"}`}>
                {product.stockStatus === "in-stock" ? "In stock" : "Out of stock"}
              </span>
            </div>
            {product.gallery.length > 1 && (
              <div className="product-thumbnails" aria-label="Product images">
                {product.gallery.map((image, index) => (
                  <button
                    type="button"
                    key={image}
                    className={selectedImage === index ? "thumbnail thumbnail-active" : "thumbnail"}
                    onClick={() => setSelectedImage(index)}
                    aria-label={`Show product image ${index + 1}`}
                    aria-pressed={selectedImage === index}
                  >
                    <img src={image} alt="" width="180" height="180" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <section className="product-info">
            <Link className="back-link" to="/shop"><ArrowLeft size={16} /> Back to shop</Link>
            <p className="product-category">{product.categoryLabel}</p>
            <h1>{product.name}</h1>
            <p className="detail-price">{formatPrice(product.price)}</p>
            <p className="product-description">{product.description}</p>

            {product.compatibleModels.length > 0 && (
              <div className="compatibility-block">
                <h2>Compatibility</h2>
                <div className="compatibility-list">
                  {product.compatibleModels.map((model) => (
                    <span key={model}><Check size={15} />{model}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="features-block">
              <h2>Product details</h2>
              <ul>
                {product.features.map((feature) => <li key={feature}><Check size={16} />{feature}</li>)}
              </ul>
            </div>

            <div className="order-actions">
              {product.price !== null && product.stockStatus === "in-stock" && (
                <button
                  type="button"
                  className="button button-dark add-to-cart-button"
                  onClick={() => {
                    addProduct(product);
                    setAddedToCart(true);
                  }}
                >
                  <ShoppingBag size={19} />
                  {addedToCart ? "Add another" : "Add to cart"}
                </button>
              )}
              {canOrder ? (
                <a className="button button-whatsapp" href={orderUrl} target="_blank" rel="noreferrer">
                  <ChatCircleText size={20} /> Order on WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  className="button button-whatsapp button-disabled"
                  disabled
                  title={product.stockStatus === "in-stock" ? "Set VITE_WHATSAPP_NUMBER to enable ordering" : "This product is out of stock"}
                >
                  <ChatCircleText size={20} /> {product.stockStatus === "in-stock" ? "Order on WhatsApp" : "Currently unavailable"}
                </button>
              )}
              {addedToCart && <p className="cart-added-note" role="status">{product.name} added to your cart.</p>}
              {showSetupHelp && product.stockStatus === "in-stock" && <p className="setup-help" role="status">Set VITE_WHATSAPP_NUMBER in frontend/.env to enable WhatsApp orders.</p>}
              {!orderUrl && product.stockStatus === "in-stock" && (
                <button className="setup-help-toggle" type="button" onClick={() => setShowSetupHelp((show) => !show)}>
                  WhatsApp orders are not configured yet
                </button>
              )}
              {product.stockStatus === "out-of-stock" && (
                <p className="stock-help">This item is currently unavailable. Check back soon or browse similar products.</p>
              )}
            </div>

            <div className="product-assurances">
              <span><ShieldCheck size={18} /> Genuine products</span>
              <span><Truck size={18} /> Delivery across Kenya</span>
              <span><ChatCircleText size={18} /> WhatsApp support</span>
            </div>
          </section>
        </div>

        {related.length > 0 && (
          <section className="related-section">
            <div className="section-heading">
              <h2>More in {product.categoryLabel.toLowerCase()}</h2>
              <Link className="text-link" to={`/shop?category=${product.category}`}>
                View category <ArrowRight size={17} />
              </Link>
            </div>
            <div className="product-grid">
              {related.map((item, index) => <ProductCard key={item.slug} product={item} index={index} />)}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
