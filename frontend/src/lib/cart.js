export const CART_STORAGE_KEY = "urban-tech-cart";

export function sanitizeCartEntries(value, products) {
  if (!Array.isArray(value)) return [];

  const knownProducts = new Set(products.map((product) => product.slug));
  const quantities = new Map();

  for (const entry of value) {
    if (
      !entry ||
      typeof entry.slug !== "string" ||
      !knownProducts.has(entry.slug) ||
      !Number.isSafeInteger(entry.quantity) ||
      entry.quantity < 1
    ) {
      continue;
    }

    const total = (quantities.get(entry.slug) || 0) + entry.quantity;
    if (Number.isSafeInteger(total)) quantities.set(entry.slug, total);
  }

  return [...quantities].map(([slug, quantity]) => ({ slug, quantity }));
}

export function getCartLines(entries, products) {
  const productsBySlug = new Map(products.map((product) => [product.slug, product]));

  return entries.flatMap(({ slug, quantity }) => {
    const product = productsBySlug.get(slug);
    if (!product) return [];

    return [{
      product,
      quantity,
      lineTotal: product.price === null ? null : product.price * quantity,
    }];
  });
}

export function addCartProduct(entries, product, quantity = 1) {
  if (
    !product ||
    typeof product.slug !== "string" ||
    !Number.isSafeInteger(product.price) ||
    product.price < 1 ||
    product.stockStatus !== "in-stock" ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  ) {
    return entries;
  }

  const current = entries.find((entry) => entry.slug === product.slug);
  if (!current) return [...entries, { slug: product.slug, quantity }];

  const nextQuantity = current.quantity + quantity;
  if (!Number.isSafeInteger(nextQuantity) || !Number.isSafeInteger(product.price * nextQuantity)) {
    return entries;
  }

  return entries.map((entry) =>
    entry.slug === product.slug ? { ...entry, quantity: nextQuantity } : entry,
  );
}

export function setCartQuantity(entries, slug, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) return entries;
  return entries.map((entry) => entry.slug === slug ? { ...entry, quantity } : entry);
}

export function removeCartProduct(entries, slug) {
  return entries.filter((entry) => entry.slug !== slug);
}

export function cartSubtotal(lines) {
  return lines.reduce((total, line) => total + (line.lineTotal || 0), 0);
}
