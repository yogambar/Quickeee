import { describe, expect, it } from 'vitest'
import { findCoupon } from '../data/offers'
import type { CartLine, Coupon, Product } from '../types/shop'
import { couponDiscount, couponEligibility } from '../utils/coupons'
import { calculatePricing, cartSubtotal, deliveryFee, discountPercent, money } from '../utils/pricing'

const day = '2026-12-17'
const product: Product = {
  id: 'test', brand: 'Test', name: 'Test Sneaker', category: 'Court',
  price: 999, mrp: 1499, sizes: [8], color: 'White', image: 'test.webp',
}

function line(price: number, quantity = 1): CartLine {
  return { productId: product.id, size: 8, quantity, product: { ...product, price, mrp: price + 500 } }
}

describe('prices and delivery', () => {
  it('formats INR with Indian grouping', () => {
    expect(money(1299)).toBe('₹1,299')
    expect(money(1234567)).toBe('₹12,34,567')
  })

  it('calculates and rounds the product discount percentage', () => {
    expect(discountPercent(999, 1499)).toBe(33)
    expect(discountPercent(1500, 1000)).toBe(0)
    expect(discountPercent(0, 0)).toBe(0)
  })

  it('charges nothing on an empty bag, even when passed a coupon', () => {
    expect(calculatePricing([], day, findCoupon('KICKS100'))).toEqual({
      mrp: 0, subtotal: 0, productDiscount: 0, couponDiscount: 0, delivery: 0,
      amountToFreeDelivery: 0, savings: 0, payable: 0,
    })
  })

  it.each([[0, 0], [999, 49], [1000, 0]])('charges the delivery fee from subtotal %i', (subtotal, fee) => {
    expect(deliveryFee(subtotal)).toBe(fee)
  })

  it('multiplies each price and MRP by quantity and derives all totals', () => {
    const items = [line(1000, 2), line(999)]
    expect(cartSubtotal(items)).toBe(2999)
    expect(calculatePricing(items, day, findCoupon('SOLE15'))).toEqual({
      mrp: 4499, productDiscount: 1500, subtotal: 2999, couponDiscount: 300, delivery: 0,
      amountToFreeDelivery: 0, savings: 1800, payable: 2699,
    })
  })

  it('qualifies for free delivery before applying a coupon', () => {
    const coupon = findCoupon('KICKS100')
    expect(calculatePricing([line(999)], day, coupon)).toMatchObject({ amountToFreeDelivery: 1, delivery: 49, payable: 948 })
    expect(calculatePricing([line(1000)], day, coupon)).toMatchObject({ amountToFreeDelivery: 0, delivery: 0, payable: 900 })
  })
})

describe('coupons', () => {
  const offer = findCoupon('SOLE15')!

  it('matches manual codes case-insensitively and ignores surrounding spaces', () => {
    expect(findCoupon('  sole15 ')).toBe(offer)
    expect(findCoupon('UNKNOWN')).toBeUndefined()
  })

  it('uses an inclusive merchandise minimum and provides the missing amount', () => {
    expect(couponEligibility(offer, 998, day)).toEqual({ eligible: false, reason: 'minimum', missing: 1 })
    expect(couponEligibility(offer, 999, day)).toEqual({ eligible: true })
    expect(couponEligibility(offer, 0, day)).toEqual({ eligible: false, reason: 'empty' })
  })

  it('is valid on its expiry day and expired from the following day in India', () => {
    expect(couponEligibility(offer, 1000, offer.expires)).toEqual({ eligible: true })
    expect(couponEligibility(offer, 1000, '2028-01-01')).toEqual({ eligible: false, reason: 'expired' })
    expect(couponDiscount(findCoupon('AFTERHOURS'), 4000, day)).toBe(0)
  })

  it('rounds a percentage discount and applies the cap', () => {
    expect(couponDiscount(offer, 999, day)).toBe(150)
    expect(couponDiscount(offer, 5000, day)).toBe(300)
  })

  it('applies flat offers and caps the discount at the merchandise amount', () => {
    const coupon: Coupon = { type: 'flat', code: 'TEST', title: 'Test', description: '', minimum: 1, expires: day, value: 5000 }
    expect(couponDiscount(findCoupon('WELCOME200'), 1499, day)).toBe(200)
    expect(calculatePricing([line(1000)], day, coupon).payable).toBe(0)
  })
})
