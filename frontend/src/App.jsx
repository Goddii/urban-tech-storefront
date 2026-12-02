import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { SiteFooter, SiteHeader } from "./components/SiteShell.jsx";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const CatalogPage = lazy(() => import("./pages/CatalogPage.jsx"));
const ProductPage = lazy(() => import("./pages/ProductPage.jsx"));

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
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <div id="main-content" tabIndex="-1">
        <Suspense fallback={<LoadingView />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<CatalogPage />} />
            <Route path="/product/:slug/" element={<ProductPage />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>
      <SiteFooter />
    </>
  );
}
