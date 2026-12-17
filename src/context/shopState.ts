import { productById } from '../data/catalogue'
import { savedAddresses } from '../data/checkout'
import { addressErrors } from '../utils/address'
import { findCoupon } from '../data/offers'
import { couponEligibility } from '../utils/coupons'
import { createOrder, readOrder } from '../utils/orders'
import { calculatePricing, cartSubtotal } from '../utils/pricing'
import type { Address, CartItem, CartLine, OrderSnapshot, PaymentReceipt } from '../types/shop'

export const MAX_QUANTITY = 99
export const STORAGE_KEY = 'sole-district.shop.v1'

export interface ShopState {
  items: CartItem[]
  couponCode: string | null
  day: string
  addresses: Address[]
  addressId: string
  order: OrderSnapshot | null
  orderPending: boolean
}

export const initialState = (day: string): ShopState => ({
  items: [], couponCode: null, day, addresses: savedAddresses, addressId: savedAddresses[0].id, order: null, orderPending: false,
})

type CartAction =
  | { type: 'cart/add'; productId: string; size: number; quantity?: number }
  | { type: 'cart/quantity'; item: CartItem; quantity: number }
  | { type: 'cart/remove'; item: CartItem }
  | { type: 'cart/size'; item: CartItem; size: number }

export type ShopAction = CartAction
  | { type: 'coupon/apply'; code: string }
  | { type: 'coupon/remove' }
  | { type: 'date/sync'; day: string }
  | { type: 'address/select'; id: string }
  | { type: 'address/add'; address: Address }
  | { type: 'order/complete'; receipt: PaymentReceipt; id: string; placedAt: string }
  | { type: 'order/continue' }

export const itemKey = ({ productId, size }: CartItem) => `${productId}:${size}`

function hasSize(productId: string, size: number) {
  return productById.get(productId)?.sizes.includes(size) ?? false
}

function validQuantity(quantity: number) {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY
}

function addItem(items: CartItem[], item: CartItem): CartItem[] {
  const key = itemKey(item)
  const existing = items.find((entry) => itemKey(entry) === key)
  if (!existing) return [...items, item]
  return items.map((entry) => itemKey(entry) === key
    ? { ...entry, quantity: Math.min(MAX_QUANTITY, entry.quantity + item.quantity) }
    : entry)
}

export function cartLines(items: CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = productById.get(item.productId)
    return product ? [{ ...item, product }] : []
  })
}

function updateCart(state: ShopState, action: CartAction): ShopState {
  if (action.type === 'cart/add') {
    const { productId, size, quantity = 1 } = action
    if (!hasSize(productId, size) || !validQuantity(quantity)) return state
    return { ...state, items: addItem(state.items, { productId, size, quantity }) }
  }

  const key = itemKey(action.item)
  const existing = state.items.find((item) => itemKey(item) === key)
  if (!existing) return state

  switch (action.type) {
    case 'cart/quantity':
      if (!validQuantity(action.quantity) || existing.quantity === action.quantity) return state
      return { ...state, items: state.items.map((item) => itemKey(item) === key ? { ...item, quantity: action.quantity } : item) }
    case 'cart/remove':
      return { ...state, items: state.items.filter((item) => itemKey(item) !== key) }
    case 'cart/size': {
      if (existing.size === action.size || !hasSize(existing.productId, action.size)) return state
      const other = state.items.find((item) => item.productId === existing.productId && item.size === action.size)
      if (other && other.quantity + existing.quantity > MAX_QUANTITY) return state
      const items = state.items.filter((item) => itemKey(item) !== key)
      return { ...state, items: addItem(items, { ...existing, size: action.size }) }
    }
  }
}

function removeIneligibleCoupon(state: ShopState): ShopState {
  if (!state.couponCode) return state
  const coupon = findCoupon(state.couponCode)
  return coupon && couponEligibility(coupon, cartSubtotal(cartLines(state.items)), state.day).eligible
    ? state : { ...state, couponCode: null }
}

export function shopReducer(state: ShopState, action: ShopAction): ShopState {
  switch (action.type) {
    case 'coupon/apply': {
      if (state.orderPending) return state
      const coupon = findCoupon(action.code)
      if (!coupon || !couponEligibility(coupon, cartSubtotal(cartLines(state.items)), state.day).eligible) return state
      return { ...state, couponCode: coupon.code }
    }
    case 'coupon/remove':
      return !state.orderPending && state.couponCode ? { ...state, couponCode: null } : state
    case 'address/select':
      return state.addresses.some(({ id }) => id === action.id) ? { ...state, addressId: action.id } : state
    case 'address/add':
      if (Object.keys(addressErrors(action.address)).length) return state
      return { ...state, addresses: [...state.addresses, action.address], addressId: action.address.id }
    case 'date/sync':
      return action.day === state.day ? state : removeIneligibleCoupon({ ...state, day: action.day })
    case 'order/complete': {
      if (state.orderPending || !state.items.length) return state
      const lines = cartLines(state.items)
      const pricing = calculatePricing(lines, state.day, findCoupon(state.couponCode))
      return {
        ...state,
        order: createOrder(action.id, action.placedAt, lines, pricing, action.receipt),
        orderPending: true,
      }
    }
    case 'order/continue':
      return state.orderPending ? { ...state, items: [], couponCode: null, orderPending: false } : state
    case 'cart/add': {
      if (state.orderPending && !hasSize(action.productId, action.size)) return state
      const current = state.orderPending ? { ...state, items: [], couponCode: null, orderPending: false } : state
      return removeIneligibleCoupon(updateCart(current, action))
    }
    default:
      return state.orderPending ? state : removeIneligibleCoupon(updateCart(state, action))
  }
}

export function hydrateShop(raw: string | null, day: string): ShopState {
  try {
    const saved: unknown = JSON.parse(raw ?? 'null')
    if (!saved || typeof saved !== 'object' || !('items' in saved) || !Array.isArray(saved.items)) return initialState(day)

    const items = saved.items.reduce<CartItem[]>((result, item: unknown) => {
      if (!item || typeof item !== 'object' || !('productId' in item) || !('size' in item) || !('quantity' in item)) return result
      const { productId, size, quantity } = item
      if (typeof productId !== 'string' || typeof size !== 'number' || typeof quantity !== 'number') return result
      if (!hasSize(productId, size) || !validQuantity(quantity)) return result
      return addItem(result, { productId, size, quantity })
    }, [])
    const couponCode = 'couponCode' in saved && typeof saved.couponCode === 'string' ? findCoupon(saved.couponCode)?.code ?? null : null
    const order = 'order' in saved ? readOrder(saved.order) : null
    const orderPending = !!order && 'orderPending' in saved && saved.orderPending === true
    return removeIneligibleCoupon({ ...initialState(day), items, couponCode, order, orderPending })
  } catch {
    return initialState(day)
  }
}
