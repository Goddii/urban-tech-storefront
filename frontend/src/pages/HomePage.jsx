import { ArrowRight, ShieldCheck, Truck, HandCoins, ChatCircleText } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { PageMeta } from "../components/SiteShell.jsx";
import { categories, products } from "../data/products.js";

const trustItems = [
  { icon: ShieldCheck, title: "Genuine products", text: "Everyday accessories you can trust" },
  { icon: Truck, title: "Fast delivery", text: "Delivery options across Kenya" },
  { icon: HandCoins, title: "Pay on delivery", text: "Pay when your order arrives" },
  { icon: ChatCircleText, title: "WhatsApp support", text: "Get help choosing your gear" },
];

function ProductSection({ title, items, linkText, linkTo }) {
  return (
    <section className="section-space page-width">
      <div className="section-heading">
        <h2>{title}</h2>
        <Link className="text-link" to={linkTo}>{linkText}<ArrowRight size={17} /></Link>
      </div>
      <div className="product-grid">
        {items.map((product, index) => <ProductCard key={product.slug} product={product} index={index} />)}
      </div>
    </section>
  );
}

export default function HomePage() {
  const newArrivals = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const bestSellers = products.filter((product) => product.bestSeller).slice(0, 4);

  return (
    <>
      <PageMeta
        title="Tech accessories for everyday life"
        description="Shop phone cases, chargers, audio and everyday tech accessories in Kenya."
      />
      <main>
        <section className="hero page-width">
          <div className="hero-copy">
            <p className="hero-kicker">Gadgets for your everyday</p>
            <h1>Small upgrades.<br /><span>Big difference.</span></h1>
            <p className="hero-description">
              Phone essentials, audio and useful gadgets. Order directly on WhatsApp and pay on delivery.
            </p>
            <div className="hero-actions">
              <Link className="button button-dark" to="/shop">
                Shop accessories <ArrowRight size={17} />
              </Link>
              <Link className="button button-outline" to="/shop?category=phone-cases">
                Find a phone case
              </Link>
            </div>
          </div>
          <div className="hero-visual">
            <img
              src="/images/hero-headphones.webp"
              alt="Pink over-ear headphones against a pink background"
              width="1400"
              height="1100"
              fetchpriority="high"
              decoding="async"
            />
            <span className="hero-note">Made for everyday use</span>
            <span className="hero-stamp">PAY<br />ON<br />DELIVERY</span>
          </div>
        </section>

        <div className="marquee" aria-label="Genuine products, quick delivery and WhatsApp support">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <span className="marquee-group" key={copy} aria-hidden={copy === 1}>
                <span>Genuine accessories</span>
                <i />
                <span>Fast delivery across Kenya</span>
                <i />
                <span>Pay on delivery</span>
                <i />
                <span>Order on WhatsApp</span>
                <i />
              </span>
            ))}
          </div>
        </div>

        <section className="category-section page-width section-space" aria-labelledby="category-title">
          <div className="section-heading">
            <h2 id="category-title">Shop by category</h2>
            <Link className="text-link" to="/shop">All products <ArrowRight size={17} /></Link>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <Link
                to={`/shop?category=${category.slug}`}
                className={`category-tile category-tile-${index + 1}`}
                key={category.slug}
              >
                <img src={category.image} alt="" width="700" height="700" loading="lazy" decoding="async" />
                <span className="category-tile-name">{category.name}</span>
                <span className="category-tile-arrow" aria-hidden="true"><ArrowRight size={18} /></span>
              </Link>
            ))}
          </div>
        </section>

        <ProductSection
          title="New arrivals"
          items={newArrivals}
          linkText="See all new gear"
          linkTo="/shop?sort=newest"
        />

        <section className="offer-band">
          <div className="offer-content page-width">
            <div>
              <p className="offer-kicker">Easy to order</p>
              <h2>Find it. Message us.<br />We’ll deliver.</h2>
            </div>
            <p>Choose your accessory, confirm compatibility with our team, and place your order on WhatsApp.</p>
            <Link to="/shop" className="button button-light">Browse the catalogue <ArrowRight size={17} /></Link>
          </div>
        </section>

        <ProductSection
          title="Best sellers"
          items={bestSellers}
          linkText="Shop best sellers"
          linkTo="/shop?sort=newest"
        />

        <section className="trust-section" aria-label="Shopping with us">
          <div className="trust-grid page-width">
            {trustItems.map(({ icon: Icon, title, text }) => (
              <div className="trust-item" key={title}>
                <span className="trust-icon"><Icon size={23} weight="regular" /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
