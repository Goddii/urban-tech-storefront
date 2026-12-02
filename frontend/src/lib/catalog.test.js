import test from "node:test";
import assert from "node:assert/strict";
import {
  checkoutWhatsAppUrl,
  filterProducts,
  formatPrice,
  normalizeKenyanPhoneNumber,
  whatsappOrderUrl,
  whatsappSupportUrl,
} from "./catalog.js";
import { addCartProduct, cartSubtotal, getCartLines, removeCartProduct, sanitizeCartEntries, setCartQuantity } from "./cart.js";
import { products } from "../data/products.js";

test("uses local flyer photos and restricts the Samsung case to its listed model", () => {
  const samsungCase = products.find((product) => product.slug === "astronaut-duck-case-samsung-a25-5g");
  assert.equal(products.length, 12);
  assert.deepEqual(samsungCase.compatibleModels, ["Samsung Galaxy A25 5G (2023)"]);
  assert.ok(products.every((product) => product.image.startsWith("/products/")));
});

test("filters by category, maximum price, compatible device and query together", () => {
  const result = filterProducts(products, {
    category: "charging",
    minimum: "",
    maximum: "650",
    model: "iPhone with Lightning connector",
    query: "PUNEX",
    sort: "newest",
  });

  assert.deepEqual(result.map((product) => product.slug), ["punex-pu-320-lightning-cable"]);
});

test("sorts confirmed prices first and keeps newest as the default", () => {
  const base = { category: "", minimum: "", maximum: "", model: "", query: "" };
  assert.equal(filterProducts(products, { ...base, sort: "price-asc" })[0].price, 599);
  assert.equal(filterProducts(products, { ...base, sort: "price-desc" })[0].price, 1699);
  assert.equal(filterProducts(products, { ...base, sort: "price-asc" }).at(-1).price, null);
  assert.equal(filterProducts(products, { ...base, sort: "newest" })[0].slug, "magsafe-clear-case-iphone");
});

test("formats prices in Kenyan shillings", () => {
  assert.match(formatPrice(1699), /KSh/);
  assert.match(formatPrice(1699), /1,699/);
  assert.equal(formatPrice(null), "Price on request");
});

test("price ranges exclude products whose price is not confirmed", () => {
  const result = filterProducts(products, {
    category: "",
    minimum: "",
    maximum: "1000",
    model: "",
    query: "",
    sort: "newest",
  });

  assert.deepEqual(result.map((product) => product.slug), ["punex-pu-320-lightning-cable"]);
});

test("creates an encoded WhatsApp order link only for configured Kenyan numbers", () => {
  const product = products[0];
  const url = whatsappOrderUrl(product, "https://shop.example/product/example/", "254712345678");
  assert.ok(url);
  assert.match(url, /^https:\/\/wa\.me\/254712345678\?text=/);
  assert.match(decodeURIComponent(url), /Price: Please confirm the current price/);
  assert.match(decodeURIComponent(url), /https:\/\/shop\.example\/product\/example\//);
  assert.equal(whatsappOrderUrl(product, "https://shop.example/", ""), null);
  assert.match(whatsappSupportUrl("254712345678"), /^https:\/\/wa\.me\/254712345678\?text=/);
  assert.equal(whatsappSupportUrl("2547XXXXXXXX"), null);
});

test("adds only priced in-stock products and totals quantities from current catalogue prices", () => {
  const cable = products.find((product) => product.price === 599);
  const unpriced = products.find((product) => product.price === null);
  const unavailable = { ...cable, slug: "unavailable-cable", stockStatus: "out-of-stock" };

  let entries = addCartProduct([], cable);
  entries = addCartProduct(entries, cable, 2);
  assert.deepEqual(entries, [{ slug: cable.slug, quantity: 3 }]);
  assert.deepEqual(addCartProduct(entries, unpriced), entries);
  assert.deepEqual(addCartProduct(entries, unavailable), entries);
  assert.equal(cartSubtotal(getCartLines(entries, products)), 1797);
});

test("sanitizes stored cart records and supports quantity changes and removal", () => {
  const [cable, charger] = products.filter((product) => product.price !== null);
  const saved = sanitizeCartEntries([
    { slug: cable.slug, quantity: 2 },
    { slug: cable.slug, quantity: 3 },
    { slug: charger.slug, quantity: 1 },
    { slug: "not-a-product", quantity: 1 },
    { slug: cable.slug, quantity: 0 },
  ], products);

  assert.deepEqual(saved, [
    { slug: cable.slug, quantity: 5 },
    { slug: charger.slug, quantity: 1 },
  ]);
  assert.deepEqual(setCartQuantity(saved, cable.slug, 2), [
    { slug: cable.slug, quantity: 2 },
    { slug: charger.slug, quantity: 1 },
  ]);
  assert.deepEqual(removeCartProduct(saved, cable.slug), [{ slug: charger.slug, quantity: 1 }]);
});

test("normalizes Kenyan mobile numbers and creates an itemized WhatsApp checkout message", () => {
  const [cable] = products.filter((product) => product.price !== null);
  const lines = [{ product: cable, quantity: 2, lineTotal: cable.price * 2 }];
  const customer = {
    name: "Amina Wanjiku",
    phone: "0712 345 678",
    county: "Nairobi",
    town: "Westlands",
    landmark: "ABC Place",
  };
  const url = checkoutWhatsAppUrl(lines, customer, "254712345678");

  assert.equal(normalizeKenyanPhoneNumber(customer.phone), "254712345678");
  assert.equal(normalizeKenyanPhoneNumber("+254 112 345 678"), "254112345678");
  assert.equal(normalizeKenyanPhoneNumber("12345"), null);
  assert.ok(url);
  const message = decodeURIComponent(url);
  assert.match(message, /2 x PUNEX PU-320 Lightning Cable - KSh 1,198/);
  assert.match(message, /Delivery fee: Please confirm before payment/);
  assert.match(message, /Website M-Pesa checkout is not connected yet/);
  assert.match(message, /Phone: 254712345678/);
  assert.equal(checkoutWhatsAppUrl(lines, customer, ""), null);
});
