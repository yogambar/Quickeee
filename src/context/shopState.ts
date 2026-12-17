import { productById } from '../data/catalogue'
import type { CartItem, CartLine } from '../types/shop'

export const MAX_QUANTITY = 99
export const STORAGE_KEY = 'sole-district.shop.v1'

export interface ShopState {
  items: CartItem[]
}

export const initialState: ShopState = { items: [] }

export type ShopAction =
  | { type: 'cart/add'; productId: string; size: number; quantity?: number }
  | { type: 'cart/quantity'; item: CartItem; quantity: number }
  | { type: 'cart/remove'; item: CartItem }
  | { type: 'cart/size'; item: CartItem; size: number }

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

export function shopReducer(state: ShopState, action: ShopAction): ShopState {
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

export function hydrateShop(raw: string | null): ShopState {
  try {
    const saved: unknown = JSON.parse(raw ?? 'null')
    if (!saved || typeof saved !== 'object' || !('items' in saved) || !Array.isArray(saved.items)) return initialState

    const items = saved.items.reduce<CartItem[]>((result, item: unknown) => {
      if (!item || typeof item !== 'object' || !('productId' in item) || !('size' in item) || !('quantity' in item)) return result
      const { productId, size, quantity } = item
      if (typeof productId !== 'string' || typeof size !== 'number' || typeof quantity !== 'number') return result
      if (!hasSize(productId, size) || !validQuantity(quantity)) return result
      return addItem(result, { productId, size, quantity })
    }, [])
    return { items }
  } catch {
    return initialState
  }
}
