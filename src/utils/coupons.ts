import type { Coupon } from '../types/shop'
import { money } from './pricing'

export type Eligibility =
  | { eligible: true }
  | { eligible: false; reason: 'expired' | 'empty' | 'minimum'; missing?: number }

export function couponEligibility(coupon: Coupon, subtotal: number, day: string): Eligibility {
  if (day > coupon.expires) return { eligible: false, reason: 'expired' }
  if (subtotal <= 0) return { eligible: false, reason: 'empty' }
  if (subtotal < coupon.minimum) return { eligible: false, reason: 'minimum', missing: coupon.minimum - subtotal }
  return { eligible: true }
}

export function couponDiscount(coupon: Coupon | undefined, subtotal: number, day: string) {
  if (!coupon || !couponEligibility(coupon, subtotal, day).eligible) return 0
  const discount = coupon.type === 'flat' ? coupon.value : Math.min(coupon.cap, Math.round(subtotal * coupon.value / 100))
  return Math.max(0, Math.min(discount, subtotal))
}

export function ineligibilityMessage(eligibility: Extract<Eligibility, { eligible: false }>) {
  if (eligibility.reason === 'expired') return 'This coupon has expired.'
  if (eligibility.reason === 'empty') return 'Add a sneaker to your bag to use this coupon.'
  return `Add ${money(eligibility.missing ?? 0)} more to unlock this coupon.`
}
