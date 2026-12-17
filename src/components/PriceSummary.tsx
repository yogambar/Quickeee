import { TrendingDown } from 'lucide-react'
import type { Pricing } from '../types/shop'
import { money } from '../utils/pricing'

export function PriceSummary({ pricing, count, heading = 'summary-heading' }: { pricing: Pricing; count: number; heading?: string }) {
  return (
    <section className="price-summary" aria-labelledby={heading}>
      <div className="summary-heading">
        <h2 id={heading}>Order summary</h2>
        <span>{count} {count === 1 ? 'item' : 'items'}</span>
      </div>
      <dl>
        <div><dt>Total MRP</dt><dd>{money(pricing.mrp)}</dd></div>
        <div><dt>Product discount</dt><dd className="discount-text">−{money(pricing.productDiscount)}</dd></div>
        <div><dt>Coupon discount</dt><dd className={pricing.couponDiscount ? 'discount-text' : ''}>
          {pricing.couponDiscount ? '−' : ''}{money(pricing.couponDiscount)}
        </dd></div>
        <div><dt>Delivery</dt><dd className={!pricing.delivery ? 'discount-text' : ''}>{pricing.delivery ? money(pricing.delivery) : 'Free'}</dd></div>
      </dl>
      <div className="price-total"><span>Amount payable</span><strong>{money(pricing.payable)}</strong></div>
      {pricing.savings > 0 && <p className="savings"><TrendingDown size={16} aria-hidden="true" /> You’re saving {money(pricing.savings)} on this order</p>}
    </section>
  )
}
