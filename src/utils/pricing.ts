import type { CartLine, Coupon, Pricing } from '../types/shop'
import { couponDiscount } from './coupons'

export { money } from './money'

export function discountPercent(price: number, mrp: number) {
  return mrp > 0 ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0
}

export const FREE_DELIVERY_MINIMUM = 1_000
export const DELIVERY_FEE = 49

export function cartSubtotal(items: Pick<CartLine, 'product' | 'quantity'>[]) {
  return items.reduce((total, item) => total + item.product.price * item.quantity, 0)
}

export function deliveryFee(subtotal: number) {
  return subtotal > 0 && subtotal < FREE_DELIVERY_MINIMUM ? DELIVERY_FEE : 0
}

export function calculatePricing(items: CartLine[], day: string, coupon?: Coupon): Pricing {
  const mrp = items.reduce((total, item) => total + item.product.mrp * item.quantity, 0)
  const subtotal = cartSubtotal(items)
  const productDiscount = Math.max(0, mrp - subtotal)
  const delivery = deliveryFee(subtotal)
  const discount = couponDiscount(coupon, subtotal, day)

  return {
    mrp,
    subtotal,
    productDiscount,
    couponDiscount: discount,
    delivery,
    amountToFreeDelivery: subtotal > 0 ? Math.max(0, FREE_DELIVERY_MINIMUM - subtotal) : 0,
    savings: productDiscount + discount,
    payable: subtotal - discount + delivery,
  }
}
