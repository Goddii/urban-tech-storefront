import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  MagnifyingGlass,
  List,
  X,
  ChatCircleText,
  ShoppingBag,
} from "@phosphor-icons/react";
import { categories } from "../data/products.js";
import { whatsappSupportUrl } from "../lib/catalog.js";
import { useCart } from "../context/CartContext.jsx";

const storeName = import.meta.env.VITE_STORE_NAME || "URBAN TECH";
const supportUrl = whatsappSupportUrl(import.meta.env.VITE_WHATSAPP_NUMBER);

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { itemCount } = useCart();

  function submitSearch(event) {
    event.preventDefault();
    const search = new URLSearchParams();
    if (query.trim()) search.set("q", query.trim());
    navigate(`/shop${search.size ? `?${search}` : ""}`);
    setSearchOpen(false);
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="utility-strip">
        Genuine accessories. Fast delivery across Kenya.
      </div>
      <div className="header-main page-width">
        <button
          className="icon-button mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <List size={21} />}
        </button>
        <Link className="brand-mark" to="/" aria-label={`${storeName} home`}>
          <span className="brand-symbol" aria-hidden="true">U</span>
          <span>{storeName}</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link to="/shop">Shop all</Link>
          <Link to="/shop?category=phone-cases">Phone cases</Link>
          <Link to="/shop?category=charging">Charging</Link>
          <Link to="/shop?category=audio">Audio</Link>
          <Link to="/shop?category=everyday-gadgets">Gadgets</Link>
        </nav>
        <div className="header-actions">
          <Link className="header-cart" to="/cart" aria-label={`Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}>
            <ShoppingBag size={19} aria-hidden="true" />
            <span>Cart</span>
            {itemCount > 0 && <span className="header-cart-count" aria-hidden="true">{itemCount}</span>}
          </Link>
          <form className="header-search" onSubmit={submitSearch} role="search">
            <MagnifyingGlass size={18} aria-hidden="true" />
            <label className="sr-only" htmlFor="header-search">Search products</label>
            <input
              id="header-search"
              type="search"
              placeholder="Search products"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </form>
          <button
            type="button"
            className="icon-button mobile-search-button"
            aria-label={searchOpen ? "Close search" : "Search"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((open) => !open)}
          >
            {searchOpen ? <X size={20} /> : <MagnifyingGlass size={20} />}
          </button>
        </div>
      </div>
      {searchOpen && (
        <form className="mobile-search-panel" onSubmit={submitSearch} role="search">
          <label htmlFor="mobile-search">Search products</label>
          <div className="mobile-search-row">
            <input
              id="mobile-search"
              type="search"
              placeholder="Try a phone model or accessory"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
            <button type="submit" className="button button-dark">Search</button>
          </div>
        </form>
      )}
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <Link onClick={() => setMenuOpen(false)} to="/shop">Shop all</Link>
          {categories.map((category) => (
            <Link
              key={category.slug}
              onClick={() => setMenuOpen(false)}
              to={`/shop?category=${category.slug}`}
            >
              {category.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-content">
        <div>
          <Link className="brand-mark footer-brand" to="/">
            <span className="brand-symbol" aria-hidden="true">U</span>
            <span>{storeName}</span>
          </Link>
          <p>Everyday tech accessories, selected for life on the move.</p>
        </div>
        <div className="footer-help">
          <span className="footer-help-icon"><ChatCircleText size={22} /></span>
          <div>
            <strong>Need a hand choosing?</strong>
            <p>Contact us on WhatsApp for product help.</p>
          </div>
          {supportUrl ? (
            <a className="footer-arrow" href={supportUrl} target="_blank" rel="noreferrer" aria-label="Contact us on WhatsApp">
              <ArrowRight size={20} />
            </a>
          ) : (
            <Link className="footer-arrow" to="/shop" aria-label="Browse products">
              <ArrowRight size={20} />
            </Link>
          )}
        </div>
        <small>© {new Date().getFullYear()} {storeName}. All rights reserved.</small>
      </div>
    </footer>
  );
}

export function PageMeta({ title, description, image, product }) {
  const fullTitle = title ? `${title} | ${storeName}` : `${storeName} | Tech accessories`;
  const pageUrl = typeof window === "undefined" ? "" : window.location.href.split("#")[0];
  const imagePath = image || "/products/clear-magsafe-case.webp";
  const imageUrl = typeof window === "undefined" ? imagePath : new URL(imagePath, window.location.origin).href;

  useEffect(() => {
    document.title = fullTitle;
    updateMeta('meta[name="description"]', "content", description);
    updateMeta('meta[property="og:title"]', "content", fullTitle);
    updateMeta('meta[property="og:description"]', "content", description);
    updateMeta('meta[property="og:image"]', "content", imageUrl);
    updateMeta('meta[property="og:url"]', "content", pageUrl);
    updateMeta('meta[property="og:type"]', "content", product ? "product" : "website");
  }, [description, fullTitle, imageUrl, pageUrl, product]);

  return null;
}

function updateMeta(selector, attribute, value) {
  if (!value) return;
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    const [key, selectorValue] = selector.match(/\[(.+?)="(.+?)"\]/).slice(1);
    element.setAttribute(key, selectorValue);
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}
