export type Category = 'Lifestyle' | 'Running' | 'Court' | 'Skate' | 'Trail'

export interface Product {
  id: string
  brand: string
  name: string
  category: Category
  price: number
  mrp: number
  sizes: number[]
  color: string
  image: string
}

export interface CartItem {
  productId: string
  size: number
  quantity: number
}

export interface CartLine extends CartItem {
  product: Product
}

export interface Pricing {
  mrp: number
  productDiscount: number
  subtotal: number
  couponDiscount: number
  delivery: number
  amountToFreeDelivery: number
  savings: number
  payable: number
}

interface CouponTerms {
  code: string
  title: string
  description: string
  minimum: number
  expires: string
  value: number
}

export type Coupon = CouponTerms & ({ type: 'flat' } | { type: 'percent'; cap: number })

export interface Address {
  id: string
  name: string
  mobile: string
  line1: string
  line2: string
  city: string
  state: string
  pin: string
}

export type AddressFields = Omit<Address, 'id'>

export type UpiApp = 'Google Pay' | 'PhonePe' | 'Paytm'

export type Payment =
  | { method: 'upi'; app: UpiApp | null; upiId: string }
  | { method: 'card'; number: string; name: string; expiry: string; cvv: string }
  | { method: 'bank'; bank: string }
  | { method: 'cod' }

export interface PaymentReceipt {
  method: Payment['method']
  label: string
}

export interface OrderSnapshot {
  id: string
  placedAt: string
  deliveryDate: string
  items: CartLine[]
  pricing: Pricing
  payment: PaymentReceipt
}
