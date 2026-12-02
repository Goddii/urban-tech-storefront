import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { products } from "../src/data/products.js";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, "..");
const distDir = path.join(root, "dist");
const indexPath = path.join(distDir, "index.html");
const template = await readFile(indexPath, "utf8");
const productTemplate = template.replace(
  /<meta\s+(?:name="description"|property="og:[^"]+")[^>]*>\s*/g,
  "",
);
const envText = await readFile(path.join(root, ".env"), "utf8").catch(() => "");
const envValue = (name) => {
  const raw = envText.match(new RegExp(`^${name}=(.*)$`, "m"))?.[1]?.trim() || "";
  return raw.replace(/^["']|["']$/g, "");
};
const configuredSiteUrl = process.env.VITE_SITE_URL || envValue("VITE_SITE_URL") || "http://localhost:5173";
const storeName = process.env.VITE_STORE_NAME || envValue("VITE_STORE_NAME") || "Tech accessories";
const siteUrl = configuredSiteUrl.replace(/\/+$/, "");
const htmlEscape = (value) => value
  .replaceAll("&", "&amp;")
  .replaceAll('"', "&quot;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;");

for (const product of products) {
  const productUrl = `${siteUrl}/product/${product.slug}/`;
  const title = `${product.name} | ${storeName}`;
  const price = product.price === null
    ? null
    : `KSh ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(product.price)}`;
  const productImages = product.gallery.map((image) => new URL(image, siteUrl).href);
  const structuredProduct = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: productImages,
    ...(product.price === null ? {} : {
      offers: {
        "@type": "Offer",
        price: product.price,
        priceCurrency: "KES",
        availability: product.stockStatus === "in-stock"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        url: productUrl,
      },
    }),
  };
  const metadata = [
    `<title>${htmlEscape(title)}</title>`,
    `<meta name="description" content="${htmlEscape(product.description)}">`,
    `<meta property="og:type" content="product">`,
    `<meta property="og:title" content="${htmlEscape(title)}">`,
    `<meta property="og:description" content="${htmlEscape(price ? `${price} | ${product.description}` : product.description)}">`,
    `<meta property="og:image" content="${htmlEscape(productImages[0])}">`,
    `<meta property="og:url" content="${htmlEscape(productUrl)}">`,
    ...(product.price === null ? [] : [
      `<meta property="product:price:amount" content="${product.price}">`,
      `<meta property="product:price:currency" content="KES">`,
    ]),
    `<link rel="canonical" href="${htmlEscape(productUrl)}">`,
    `<script type="application/ld+json">${JSON.stringify(structuredProduct)}</script>`,
  ].join("\n    ");
  const productHtml = productTemplate.replace(/<title>.*?<\/title>/s, metadata);
  const outputDir = path.join(distDir, "product", product.slug);
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, "index.html"), productHtml);
}

console.log(`Generated shareable HTML metadata for ${products.length} products.`);
