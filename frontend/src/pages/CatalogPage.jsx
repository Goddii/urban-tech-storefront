import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, SlidersHorizontal } from "@phosphor-icons/react";
import ProductCard from "../components/ProductCard.jsx";
import { PageMeta } from "../components/SiteShell.jsx";
import { categories, products } from "../data/products.js";
import { filterProducts } from "../lib/catalog.js";

const models = [...new Set(products.flatMap((product) => product.compatibleModels))].sort();

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filters = {
    category: searchParams.get("category") || "",
    minimum: searchParams.get("min") || "",
    maximum: searchParams.get("max") || "",
    model: searchParams.get("model") || "",
    query: searchParams.get("q") || "",
    sort: searchParams.get("sort") || "newest",
  };
  const visibleProducts = useMemo(() => filterProducts(products, filters), [
    filters.category, filters.minimum, filters.maximum, filters.model, filters.query, filters.sort,
  ]);
  const activeCategory = categories.find((category) => category.slug === filters.category);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
  }

  return (
    <>
      <PageMeta
        title={activeCategory ? activeCategory.name : "Shop all accessories"}
        description="Browse phone cases, charging accessories, audio, wearables and everyday gadgets."
      />
      <main className="page-width catalog-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span><span>Shop</span>
          {activeCategory && <><span aria-hidden="true">/</span><span>{activeCategory.name}</span></>}
        </nav>
        <header className="catalog-heading">
          <div>
            <p className="catalog-kicker">The everyday tech edit</p>
            <h1>{activeCategory ? activeCategory.name : "All accessories"}</h1>
            <p className="catalog-intro">Useful add-ons for your phone, desk and day out.</p>
          </div>
          <label className="sort-control">
            <span>Sort by</span>
            <select value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value)}>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </header>

        <div className="catalog-layout">
          <aside className={`filter-panel ${filtersOpen ? "filter-panel-open" : ""}`}>
            <div className="filter-title">
              <h2><SlidersHorizontal size={17} /> Filters</h2>
              <button type="button" className="clear-filter" onClick={clearFilters}>Clear all</button>
            </div>
            <fieldset>
              <legend>Category</legend>
              <label className="filter-option">
                <input type="radio" name="category" checked={!filters.category} onChange={() => updateFilter("category", "")} />
                <span>All categories</span>
              </label>
              {categories.map((category) => (
                <label className="filter-option" key={category.slug}>
                  <input
                    type="radio"
                    name="category"
                    checked={filters.category === category.slug}
                    onChange={() => updateFilter("category", category.slug)}
                  />
                  <span>{category.name}</span>
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Price range (KSh)</legend>
              <div className="price-fields">
                <label>
                  <span>Minimum</span>
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={filters.minimum}
                    onChange={(event) => updateFilter("min", event.target.value)}
                    aria-label="Minimum price in Kenyan shillings"
                  />
                </label>
                <label>
                  <span>Maximum</span>
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={filters.maximum}
                    onChange={(event) => updateFilter("max", event.target.value)}
                    aria-label="Maximum price in Kenyan shillings"
                  />
                </label>
              </div>
            </fieldset>
            <fieldset>
              <legend>Phone or device</legend>
              <label className="sr-only" htmlFor="model-filter">Choose a compatible device</label>
              <select
                id="model-filter"
                className="filter-select"
                value={filters.model}
                onChange={(event) => updateFilter("model", event.target.value)}
              >
                <option value="">All devices</option>
                {models.map((model) => <option value={model} key={model}>{model}</option>)}
              </select>
            </fieldset>
          </aside>

          <section className="catalog-results" aria-label="Product results">
            <div className="results-toolbar">
              <p>{visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}</p>
              <button
                type="button"
                className="filter-toggle"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <SlidersHorizontal size={17} /> {filtersOpen ? "Hide filters" : "Filters"}
              </button>
            </div>
            {visibleProducts.length > 0 ? (
              <div className="product-grid catalog-product-grid">
                {visibleProducts.map((product, index) => (
                  <ProductCard key={product.slug} product={product} index={index} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>No products found</h2>
                <p>Try clearing a filter or searching for a different phone model or accessory.</p>
                <button className="button button-dark" type="button" onClick={clearFilters}>
                  Clear filters <ArrowRight size={17} />
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
