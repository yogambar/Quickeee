import { createContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { findCoupon } from '../data/offers'
import { indiaDay } from '../utils/dates'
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
    return hydrateShop(localStorage.getItem(STORAGE_KEY), indiaDay())
  } catch {
    return initialState(indiaDay())
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(shopReducer, undefined, readStorage)
  const { items, couponCode, day, order, orderPending } = state

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, couponCode, order, orderPending }))
    } catch {
      // Shopping remains available when storage is blocked or full.
    }
  }, [items, couponCode, order, orderPending])

  useEffect(() => {
    const syncDay = () => dispatch({ type: 'date/sync', day: indiaDay() })
    window.addEventListener('focus', syncDay)
    const timer = window.setInterval(syncDay, 60_000)
    return () => {
      window.removeEventListener('focus', syncDay)
      window.clearInterval(timer)
    }
  }, [])

  const lines = useMemo(() => cartLines(items), [items])
  const pricing = useMemo(() => calculatePricing(lines, day, findCoupon(couponCode)), [lines, day, couponCode])
  const count = useMemo(() => items.reduce((total, item) => total + item.quantity, 0), [items])
  const value = useMemo(() => ({ state, dispatch, lines, pricing, count }), [state, lines, pricing, count])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
