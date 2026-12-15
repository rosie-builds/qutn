# قُطن · QUTN — Egyptian cotton home store (PWA + Android)

A bilingual (Arabic-first, RTL) storefront for an Egyptian cotton home-textile brand:
catalogue, search, product pages, cart, checkout, orders, favourites and an account page.

- **Live (PWA):** https://rosie-builds.github.io/qutn/
- **Stack:** React 18 + Vite + TypeScript, SQLite in the browser (`sql.js` + IndexedDB persistence), PWA via `vite-plugin-pwa`, Android build via Capacitor.
- **Database:** a real SQLite database, seeded on first run with 14 products in 5 categories, then persisted to IndexedDB so the whole store works offline. Cart, favourites, orders and the profile are all rows in SQLite.
- **Design:** warm paper palette, hairline rules instead of shadows, El Messiri display type over IBM Plex Sans Arabic, tabular figures, EGP prices in Western digits.
- **Demo build:** payment is simulated and all data stays on the device.

## Screenshots

Captured from the live site with `scripts/screenshots.mjs`.

| Home | Shop |
| --- | --- |
| ![home](docs/screens/home-desktop.jpg) | ![shop](docs/screens/shop-desktop.jpg) |

| Product | Cart |
| --- | --- |
| ![product](docs/screens/product-desktop.jpg) | ![cart](docs/screens/cart-desktop.jpg) |

| Checkout | Order |
| --- | --- |
| ![checkout](docs/screens/checkout-desktop.jpg) | ![order](docs/screens/order-success.jpg) |

| Home (mobile) | Shop (mobile) |
| --- | --- |
| ![home mobile](docs/screens/home-mobile.jpg) | ![shop mobile](docs/screens/shop-mobile.jpg) |

| Product (mobile) | Cart (mobile) |
| --- | --- |
| ![product mobile](docs/screens/product-mobile.jpg) | ![cart mobile](docs/screens/cart-mobile.jpg) |

Orders: ![orders](docs/screens/orders-desktop.jpg)

## Run

```bash
npm install
npm run dev      # http://localhost:5199
npm run build
npm run preview
```

## Android

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

The APK is built by `.github/workflows/android.yml` on every push and attached as the
`qutn-debug-apk` artifact.

## Data model

`categories`, `products`, `cart_items`, `favourites`, `orders`, `order_items`, `profile`,
`promos` — see `src/db/db.ts`. Queries are plain SQL; the catalogue seeds from `src/db/seed.ts`.
