import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { CartProvider } from "./context/CartContext.jsx";
import { SiteFooter, SiteHeader } from "./components/SiteShell.jsx";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const CatalogPage = lazy(() => import("./pages/CatalogPage.jsx"));
const ProductPage = lazy(() => import("./pages/ProductPage.jsx"));
const CartPage = lazy(() => import("./pages/CartPage.jsx"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage.jsx"));

function LoadingView() {
  return (
    <main className="page-width loading-view" aria-label="Loading page">
      <span className="loading-bar" />
      <span className="loading-bar loading-bar-short" />
      <div className="loading-grid">
        {[0, 1, 2, 3].map((item) => <span className="loading-tile" key={item} />)}
      </div>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="page-width not-found">
      <h1>Page not found</h1>
      <p>The page you’re looking for is no longer available.</p>
      <a className="button button-dark" href="/shop">Browse products</a>
    </main>
  );
}

export default function App() {
  return (
    <CartProvider>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <div id="main-content" tabIndex="-1">
        <Suspense fallback={<LoadingView />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<CatalogPage />} />
            <Route path="/product/:slug/" element={<ProductPage />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>
      <SiteFooter />
    </CartProvider>
  );
}
