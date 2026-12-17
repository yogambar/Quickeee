# SOLE DISTRICT

A sneaker storefront built by **Yogambar Singh** for the Quickeee Software Development Intern engineering assignment. Browse the collection, build a bag, find an offer, check out with a mock payment and review the order confirmation.

[Live storefront](https://yogambar.github.io/Quickeee/) · [GitHub repository](https://github.com/yogambar/Quickeee) · [Design decisions](DESIGN_DECISIONS.md) · [Assignment checklist](docs/ASSIGNMENT_CHECKLIST.md)

## Features

- 12 sneakers across five categories, with search, size and price filters, three sort orders, image fallbacks and a size picker.
- A persistent shopping bag with editable sizes and quantities, a live item count, item removal and a shared price breakdown.
- Six coupons, including one expired offer, with a best-offer indicator, manual entry, percentage caps and automatic invalidation.
- Delivery address selection and validation, plus mock UPI, card, net banking and cash on delivery.
- A saved confirmation with an order ID, payment summary, purchased items and estimated delivery.

## Getting started

Use Node.js 22 LTS and npm.

```bash
git clone https://github.com/yogambar/Quickeee.git
cd Quickeee
npm ci
npm run dev
```

Open the local URL printed by Vite. The available checks and build commands are below.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest business logic tests |
| `npm run lint` | Run ESLint and the React Hooks rules |
| `npm run typecheck` | Check TypeScript without emitting files |
| `npm run build` | Type-check and build the production site into `dist/` |
| `npm run preview` | Preview the production build locally |

## Stack

| Tool | Role |
| --- | --- |
| React, Vite and TypeScript | Component UI, fast development builds and typed domain models |
| Tailwind CSS | Shared tokens, utilities and an accessible reset, with named CSS for page layouts |
| React Router | Navigation, route-level loading and guards |
| Context API and useReducer | Shared bag, offers, delivery addresses and order lifecycle |
| LocalStorage and local JSON | Local persistence and self-contained mock catalog, offers and checkout data |
| Lucide React and Framer Motion | Consistent icons and small confirmation or feedback animations |
| Vitest | Repeatable business-rule and reducer tests |

## Project layout

```text
src/
  components/   Shared UI, modals, pricing and checkout controls
  context/      Store reducer, selectors and persistence
  data/         Products, coupon definitions and mock checkout data
  hooks/        Typed access to the store
  pages/        Five shopping screens
  tests/        Pricing, coupon, payment and store tests
  types/        Domain types
  utils/        Pure pricing, validation, order and date helpers
  App.tsx       Shared layout and routing
  main.tsx      App entry point and providers
public/images/  Optimized local WebP sneaker and campaign images
docs/           Requirements checklist, screenshots and demo
```

## Pricing and offers

- Merchandise subtotal is the sum of selling prices multiplied by quantities. Total MRP uses the original prices, and product discount is the difference.
- Coupon minimums use the merchandise subtotal before coupon or delivery and include the stated minimum. Coupon expiry dates are inclusive in India Standard Time.
- Percentage savings are rounded to the nearest rupee, limited by the coupon cap and then clamped to the merchandise subtotal. Flat discounts are also clamped. One coupon can apply at a time.
- Delivery costs ₹49 for a non-empty bag below ₹1,000. It is free at ₹1,000 or above and on an empty bag. Coupon discounts do not affect delivery eligibility.
- Payable is the merchandise subtotal minus coupon savings plus delivery. COD is available for a positive payable amount below ₹5,000.

## Mock payments

Use test data from this table. The UPI apps and bank choices simulate an approval in the browser.

| Method | Test data |
| --- | --- |
| UPI app | Google Pay, PhonePe or Paytm |
| UPI ID | `demo@upi` succeeds, `fail@upi` simulates a decline |
| Card | `4111 1111 1111 1111`, Test Shopper, a future expiry, `123` |
| Net banking | Select a listed bank, such as Federal Bank |
| Cash on delivery | Place an order with a positive total under ₹5,000 |

Payment inputs exist only in checkout component memory. LocalStorage contains cart lines, the applied code and the latest non-sensitive order receipt. Addresses added during checkout are held in app memory for that session.

## Design and limitations

Off-white backgrounds, condensed editorial typography, a lime accent and original studio-style visuals give the product a streetwear shop identity. The same button and border treatments carry through a quieter checkout. The catalog uses fictional brands and original, locally bundled generated imagery.

This is a self-contained demo with fixed mock inventory, a per-size quantity limit of 99, a four-day delivery estimate and one saved receipt per browser. Cart data is scoped to the browser origin and device. Simultaneous tabs can overwrite each other’s locally saved bag.

A production iteration could add verified server-side inventory and prices, a full design review with assistive technology, deeper browser coverage and server-issued receipts. See the design notes for the reasoning behind the assignment scope. [Design decisions](DESIGN_DECISIONS.md)

## Screenshots

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Product listing | [Desktop](docs/screenshots/desktop-01-listing.png) | [Mobile](docs/screenshots/mobile-01-listing.png) |
| Shopping bag | [Desktop](docs/screenshots/desktop-02-bag.png) | [Mobile](docs/screenshots/mobile-02-bag.png) |
| Coupons | [Desktop](docs/screenshots/desktop-03-coupons.png) | [Mobile](docs/screenshots/mobile-03-coupons.png) |
| Checkout and payment | [Desktop](docs/screenshots/desktop-04-checkout.png) | [Mobile](docs/screenshots/mobile-04-checkout.png) |
| Order success | [Desktop](docs/screenshots/desktop-05-success.png) | [Mobile](docs/screenshots/mobile-05-success.png) |

## Demo video

[Watch the complete shopping flow (79 seconds, WebM)](docs/demo.webm). The walkthrough covers filtering, sizing, bag edits, coupons, delivery details, payment and confirmation.

## Deployment

GitHub Pages publishes from `main` through [the Pages workflow](.github/workflows/pages.yml). It runs lint, type checking, tests and a production build before deploying. The build uses the repository base path and generates HTML entry points for the four secondary routes. [GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

For Vercel, import `yogambar/Quickeee`, select the **Vite** preset and leave the root directory at the repository root. Use Node.js 22.x, `npm run build` and output directory `dist`. Deploy without setting `VITE_BASE_PATH`. The included `vercel.json` handles SPA routes. The optional Vercel URL can be added here once that deployment is verified. [Vercel Vite documentation](https://vercel.com/docs/frameworks/frontend/vite)
