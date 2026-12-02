import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag } from "@phosphor-icons/react";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../lib/catalog.js";

export default function ProductCard({ product, index = 0 }) {
  const { addProduct } = useCart();
  const [added, setAdded] = useState(false);
  const canAdd = product.price !== null && product.stockStatus === "in-stock";

  function addToCart() {
    addProduct(product);
    setAdded(true);
  }

  return (
    <article className="product-card" style={{ "--card-index": index }}>
      <Link
        className="product-card-image"
        to={`/product/${product.slug}/`}
        aria-label={`View ${product.name}`}
      >
        <img
          src={product.image}
          alt={`${product.name} product photo`}
          width="900"
          height="900"
          loading="lazy"
          decoding="async"
        />
        {product.bestSeller && <span className="product-label">Best seller</span>}
        {product.stockStatus === "out-of-stock" && (
          <span className="product-label label-muted">Out of stock</span>
        )}
      </Link>
      <div className="product-card-details">
        <div>
          <p className="product-category">{product.categoryLabel}</p>
          <h3><Link to={`/product/${product.slug}/`}>{product.name}</Link></h3>
          <p className="product-price">{formatPrice(product.price)}</p>
        </div>
        <div className="product-card-actions">
          <Link
            className="product-view-link"
            to={`/product/${product.slug}/`}
            aria-label={`View ${product.name}`}
          >
            <ArrowRight size={19} />
          </Link>
          {canAdd && (
            <button
              type="button"
              className="product-view-link product-add-link"
              onClick={addToCart}
              aria-label={`Add ${product.name} to cart`}
              title={added ? "Added to cart" : "Add to cart"}
            >
              <ShoppingBag size={17} />
            </button>
          )}
        </div>
      </div>
      {canAdd && <span className="sr-only" role="status">{added ? `${product.name} added to cart` : ""}</span>}
    </article>
  );
}
