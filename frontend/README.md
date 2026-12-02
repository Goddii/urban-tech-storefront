# Storefront frontend

The customer-facing catalogue is a React, Vite and Tailwind CSS application. It
currently reads products from `src/data/products.js`. The frontend includes a
local cart and checkout preparation screens, but does not yet submit orders to a
backend or process payments.

## Run locally

Use Node.js 20 or newer.

```sh
cd frontend
npm install
cp .env.example .env
# Set the shop name, real Kenyan WhatsApp number, and public site URL in .env.
npm run dev
```

Use the full international format for WhatsApp, with no `+` or spaces, for
example `2547XXXXXXXX`. Product order links are disabled until a valid number is
configured. Never deploy with the example value.

## Cart and checkout

The cart is saved in browser local storage using product slugs and quantities;
prices and product details are always read from the current catalogue. Only
in-stock products with confirmed prices can be added. Products marked "Price on
request" remain available through their WhatsApp order link and cannot enter
checkout. Checkout collects delivery details only in the current page session.
Those details are not saved in local storage and are shared only when the
customer chooses to continue to WhatsApp.

The M-Pesa STK Push option is shown as coming soon. There are no live payments
or online order submissions in this frontend phase. The WhatsApp checkout
message contains the itemized order, contact and delivery details, and asks the
shop to confirm delivery charges. Do not treat this message as a confirmed
payment or order.

## Build and preview

```sh
npm test
npm run build
npm run preview
```

The build writes static product route pages with product-specific Open Graph
metadata and Product structured data. Set `VITE_SITE_URL` to the canonical
public origin when building for deployment. Static hosting must serve
`/product/<slug>/` from the generated product directory.

## Deploy to Vercel

Set the Vercel project's Root Directory to `frontend`. The install and build
commands are `npm ci` and `npm run build`, and the output directory is `dist`.
Do not prefix these commands with `cd frontend`, because Vercel runs them from
the configured Root Directory. The root `vercel.json` contains the same
settings and an app-shell rewrite for client-side routes.

In Vercel, rename the project to `urban-tech` (Project Settings → General) and
add these Production environment variables before deploying:

- `VITE_STORE_NAME`: `URBAN TECH`
- `VITE_WHATSAPP_NUMBER`: the shop's Kenyan number in international format,
  without `+` or spaces, for example `2547XXXXXXXX`
- `VITE_SITE_URL`: the final public domain, including `https://`

These are build-time frontend settings, so redeploy after changing them.
Replace the example WhatsApp number before launch. The Vercel project name is
managed in the Vercel dashboard and is not changed by this repository.

## Backend integration boundary

The current catalogue is local data with WebP product photos made from the
client's flyers. The Samsung case is listed only for the Galaxy A25 5G (2023).
Only flyer prices that were visible are shown as confirmed; other items display
"Price on request" until the shop confirms their prices. Confirm all prices and
stock before launch. Best-seller flags are temporary merchandising selections,
not sales-report data.

When checkout is connected, the backend must receive product slugs, quantities,
and validated delivery details, then look up current prices and stock and
calculate any delivery fee itself. It should create a pending order and initiate
Daraja STK Push server-side, then confirm payment only after validating the
Daraja callback. Never put Daraja credentials, signing secrets, or payment
requests in the browser. The browser cart is for convenience only and is not a
trusted order record.

The homepage hero uses a locally optimized, illustrative headphones photo
sourced from [Unsplash](https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3).
It is a visual placeholder, not a claim that the pictured headphones are in the
catalogue.

The page and filtering behavior are separated from presentation in
`src/lib/catalog.js`; replace the local source with the Flask API when it is
available. The shop name, WhatsApp number and canonical site URL are
environment-configurable. Do not put credentials or server secrets in
`VITE_*` variables.
