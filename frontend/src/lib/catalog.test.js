import test from "node:test";
import assert from "node:assert/strict";
import { filterProducts, formatPrice, whatsappOrderUrl, whatsappSupportUrl } from "./catalog.js";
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
