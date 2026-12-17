import { createContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import type { CartLine, Pricing } from '../types/shop'
import { calculatePricing } from '../utils/pricing'
import { cartLines, hydrateShop, initialState, shopReducer, STORAGE_KEY, type ShopAction, type ShopState } from './shopState'

interface ShopContextValue {
  state: ShopState
  dispatch: Dispatch<ShopAction>
  lines: CartLine[]
  pricing: Pricing
  count: number
}

export const ShopContext = createContext<ShopContextValue | null>(null)

function readStorage() {
  try {
    return hydrateShop(localStorage.getItem(STORAGE_KEY))
  } catch {
    return initialState
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(shopReducer, undefined, readStorage)
  const { items } = state

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }))
    } catch {
      // Shopping remains available when storage is blocked or full.
    }
  }, [items])

  const lines = useMemo(() => cartLines(items), [items])
  const pricing = useMemo(() => calculatePricing(lines), [lines])
  const count = useMemo(() => items.reduce((total, item) => total + item.quantity, 0), [items])
  const value = useMemo(() => ({ state, dispatch, lines, pricing, count }), [state, lines, pricing, count])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
