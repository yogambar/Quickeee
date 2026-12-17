# Quickeee submission checklist

Source requirements were checked against the six-page assignment PDF and the implementation brief.

| Requirement | Evidence |
| --- | --- |
| Listing | 12 styles with brand, name, category, photo, size, MRP, selling price and derived discount. Both price sort directions, discount sorting, search and category, size and price filters. Clear, empty, loading and image-error states. |
| Size and bag | Size required before adding. Repeated pairs merge, variants remain separate, changing into an existing size merges. Live count, editable quantities and variants, remove and empty state. |
| Totals and delivery | Shared MRP, product discount, coupon discount, delivery and final payable. ₹49 at ₹999, free from ₹1,000, zero fee on an empty bag. Bag shows remaining spend and savings. |
| Coupons | Five active codes and one expired code, terms and expiry, ranked available offers, unavailable reasons, case-insensitive entry, flat and capped percentage discounts. Apply returns to bag. Coupons can be removed and are invalidated when eligibility changes. |
| Checkout address | Default and alternative mock addresses, add form, required values, Indian PIN and mobile checks. |
| Checkout totals | Desktop sticky summary. Mobile sticky amount with expandable breakdown. Pay or place-order button shows the exact amount. |
| Payments | Google Pay, PhonePe, Paytm and manual UPI. Grouped cards, expiry, CVV, brand and Luhn checks. Bank quick picks and a mock bank list. COD below ₹5,000. Gated submission, guarded processing, and failure and retry with `fail@upi`. |
| Success | Animated checkmark, order ID, paid or COD payable amount, payment method, order time, purchased lines and delivery estimate. Snapshot survives cart changes and refresh. Continuing releases the completed bag and coupon. Direct access without an order returns to the bag. |
| Shared state | Context and reducer, sanitized browser persistence, local JSON, pure business logic, and no persisted payment credentials. |
| Accessibility | Semantic headings and forms, labeled controls, visible focus, native dialogs and focus restore, alt text, reduced motion and persistent author footer. |
| Responsive and assets | Verified no horizontal overflow through the flow at 360px and 1440px. Photos bundled as local WebP assets, product photos lazy-loaded and missing image fallback checked. |
| Repository and docs | Public GitHub repository, milestone commits, reproducible commands, design rationale and honest scope notes. |
| Media | Five desktop and five phone screenshots, plus a 79-second full-flow WebM walkthrough. [Submission media](../README.md#screenshots) |

## Verification

- `npm test` passed all 31 tests across pricing and coupons, payment and address validation, and the reducer.
- `npm run lint`, `npm run typecheck` and `npm run build` passed.
- Headless Chrome completed the order flow at 360px and 1440px. The browser checks exercised refresh, exact price updates, changing and merging sizes, ineligible codes, mock decline, card and bank validation, address changes, COD and direct-route guards.
- axe reported no WCAG A or AA violations on the five scanned views at each of the two widths. This checks the exercised states.
- GitHub Pages returned HTTP 200 for all five public entry points. The complete desktop and phone shopping flows and browser edge-case checks also passed on the deployed site.

## Submit

- [x] [Open public GitHub repository](https://github.com/yogambar/Quickeee)
- [x] Verify the [live site](https://yogambar.github.io/Quickeee/) in a fresh browser.
- [x] Include both sets of screenshots and the demo recording from the repository README.
- [x] Include the README and design decisions.
- [ ] Reply to the original Quickeee message by **18 December at 10:00 AM IST** with the repository and live site links.
