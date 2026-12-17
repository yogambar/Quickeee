import records from './coupons.json'
import type { Coupon } from '../types/shop'

export const coupons = records as Coupon[]

export function findCoupon(code: string | null | undefined) {
  return coupons.find((coupon) => coupon.code === code?.trim().toUpperCase())
}
