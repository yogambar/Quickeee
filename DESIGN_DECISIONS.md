# SOLE DISTRICT design decisions

**Yogambar Singh · Quickeee Engineering Assignment**

## Visual direction

The catalog uses an editorial hero, condensed Barlow Condensed headlines and a functional DM Sans interface. Charcoal, off-white and lime give the storefront an identity without adding visual weight to forms. Product photography uses a shared warm backdrop and a consistent side view so shoppers can compare silhouettes. Checkout uses the same type, borders and accent with smaller headings and explicit controls.

The photographed-looking assets were created with the built-in ImageGen tool for this fictional catalog and are bundled free with the demo. The campaign prompt called for a black nubuck and mesh retro runner with acid-lime accents on rough concrete, dark side lighting and usable space for the headline. The two catalog prompts called for regular 3 × 2 contact sheets of logo-free fictional sneakers on the same warm grey background. The first set specified cream court, silver runner, olive terrace, black-lime trail, burgundy court and terracotta suede. The second specified navy high-top, cream-navy runner, lavender platform skate, sand trail, espresso leather and white-teal performance runner. The sheets were cropped into individual WebP assets. [Bundled images](public/images/)

## State and component architecture

A single provider owns the bag, applied coupon, current date in IST, session addresses and latest completed order. The reducer identifies a line by product ID and UK size. The same product in another size remains separate, and changing to an existing size merges quantities. An over-limit merge preserves both lines and reports the limit.

Pages consume the same derived pricing object. Domain functions accept explicit pricing or dates, which makes boundary cases easy to test. Checkout holds transient inputs locally and passes only a payment-method receipt label to the order action. The synchronous submission lock prevents a double click before React finishes updating the disabled button. Navigating away cancels the mock payment timer.

LocalStorage keeps only the bag, active coupon code and a limited receipt snapshot. The snapshot copies the purchased items and amounts at completion. The bag is locked after checkout and cleared when the shopper continues. Starting a new bag from the catalog releases the previous one and preserves the receipt until the next purchase.

Checkout is split into an address editor, payment selector and shared summary. The catalog and bag reuse the size dialog and product-image fallback. Route-level splitting keeps individual shopping screens separately loadable.

## Business logic

The merchandise subtotal is calculated from selling prices. Coupon eligibility and delivery thresholds use that subtotal. The exact sequence is MRP and product discount for display, coupon capped against merchandise, delivery from the pre-coupon subtotal, then final payable. Applying this order keeps coupons from making the merchandise amount negative or causing unexpected delivery fees. The COD threshold is based on the final payable amount. Coupon expiry and card month boundaries follow IST.

Card brands use mock prefix ranges and a Luhn check for supported lengths. Address validation checks required inputs and Indian mobile and PIN formats. The demo has no address lookup, issuer authorization or bank connection.

## Accessibility and responsiveness

Controls use labels and semantic groups. The native dialog provides modal keyboard containment and Escape behavior, and closing restores focus to the opener when it remains mounted. The app focuses the main region on route changes and announces status or error feedback. Phone checkout exposes the payable amount and an expandable pricing summary above the persistent author footer. Desktop keeps the price panel sticky beside the forms. CSS and Framer Motion honor reduced-motion settings.

Chrome was used to walk through the five screens at 360px and 1440px. The axe scans apply to the tested states and are complemented by manual focus and dialog checks. A complete audit would include more assistive technologies, browsers, text scaling and adverse network conditions.

## Scope and trade-offs

The five required screens, rule tests, stable assets and responsive polish took priority over wishlist, saved payment methods, multi-tab coordination, delivery slots and downloadable receipts. JSON makes the demo reproducible and readable while limiting the catalog and banking list to local mock data. Browser validation demonstrates the payment interaction without collecting provider responses.

With more time, I would add cross-browser end-to-end scenarios to CI, test with VoiceOver and NVDA, and build out inventory and fulfillment separately if the storefront needed real transactions.
