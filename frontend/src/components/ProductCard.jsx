import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import { formatPrice } from "../lib/catalog.js";

export default function ProductCard({ product, index = 0 }) {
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
        <Link
          className="product-view-link"
          to={`/product/${product.slug}/`}
          aria-label={`View ${product.name}`}
        >
          <ArrowRight size={19} />
        </Link>
      </div>
    </article>
  );
}
