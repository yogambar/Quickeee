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
