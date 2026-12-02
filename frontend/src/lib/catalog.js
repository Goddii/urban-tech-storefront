export function filterProducts(products, filters) {
  const query = filters.query.trim().toLowerCase();
  const minimum = filters.minimum === "" ? 0 : Number(filters.minimum);
  const maximum = filters.maximum === "" ? Number.POSITIVE_INFINITY : Number(filters.maximum);
  const priceFilterActive = filters.minimum !== "" || filters.maximum !== "";

  const result = products.filter((product) => {
    const matchesCategory = !filters.category || product.category === filters.category;
    const matchesPrice =
      !priceFilterActive ||
      (product.price !== null && product.price >= minimum && product.price <= maximum);
    const matchesModel =
      !filters.model || product.compatibleModels.some((model) => model === filters.model);
    const matchesQuery =
      !query ||
      [product.name, product.categoryLabel, product.description, ...product.compatibleModels]
        .join(" ")
        .toLowerCase()
        .includes(query);

    return matchesCategory && matchesPrice && matchesModel && matchesQuery;
  });

  if (filters.sort === "price-asc") {
    return result.sort((a, b) => {
      if (a.price === null) return b.price === null ? 0 : 1;
      if (b.price === null) return -1;
      return a.price - b.price;
    });
  }
  if (filters.sort === "price-desc") {
    return result.sort((a, b) => {
      if (a.price === null) return b.price === null ? 0 : 1;
      if (b.price === null) return -1;
      return b.price - a.price;
    });
  }
  return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function formatPrice(price) {
  if (price === null || price === undefined) return "Price on request";
  return `KSh ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(price)}`;
}

export function whatsappOrderUrl(product, pageUrl, number) {
  const phone = normalizeKenyanNumber(number);
  if (!phone) return null;

  const message = [
    `Hi, I would like to order ${product.name}.`,
    `Price: ${product.price === null ? "Please confirm the current price" : formatPrice(product.price)}.`,
    `Product page: ${pageUrl}`,
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function whatsappSupportUrl(number) {
  const phone = normalizeKenyanNumber(number);
  if (!phone) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent("Hi, I need help choosing a tech accessory.")}`;
}

export function normalizeKenyanPhoneNumber(number) {
  const phone = (number || "").replace(/\D/g, "");
  const international = phone.startsWith("0") ? `254${phone.slice(1)}` : phone;
  return /^254[17]\d{8}$/.test(international) ? international : null;
}

export function checkoutWhatsAppUrl(lines, customer, number) {
  const phone = normalizeKenyanNumber(number);
  const customerPhone = normalizeKenyanPhoneNumber(customer.phone);
  if (!phone || !customerPhone || lines.length === 0) return null;
  if (lines.some((line) => line.lineTotal === null || line.product.price === null)) return null;

  const subtotal = lines.reduce((total, line) => total + line.lineTotal, 0);
  const message = [
    "Hi, I would like to place this order:",
    ...lines.map(({ product, quantity, lineTotal }) =>
      `${quantity} x ${product.name} - ${formatPrice(lineTotal)}`,
    ),
    `Subtotal: ${formatPrice(subtotal)}`,
    "Delivery fee: Please confirm before payment.",
    `Name: ${customer.name.trim()}`,
    `Phone: ${customerPhone}`,
    `County: ${customer.county.trim()}`,
    `Town or area: ${customer.town.trim()}`,
    `Delivery landmark: ${customer.landmark.trim()}`,
    "Please confirm availability and delivery charges. Website M-Pesa checkout is not connected yet, so no payment has been made.",
  ].join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function normalizeKenyanNumber(number) {
  const phone = (number || "").replace(/\D/g, "");
  return /^254\d{9}$/.test(phone) ? phone : null;
}
