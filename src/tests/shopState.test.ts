import { describe, expect, it } from 'vitest'
import { hydrateShop, initialState, MAX_QUANTITY, shopReducer, type ShopAction } from '../context/shopState'

const day = '2026-12-17'
const add: ShopAction = { type: 'cart/add', productId: 'high-street', size: 7 }
const first = () => shopReducer(initialState(day), add)

describe('bag reducer and persistence', () => {
  it('rejects nonexistent products, unavailable sizes and invalid quantities', () => {
    const state = initialState(day)
    expect(shopReducer(state, { ...add, productId: 'unknown' })).toBe(state)
    expect(shopReducer(state, { ...add, size: 5 })).toBe(state)
    expect(shopReducer(state, { ...add, quantity: -1 })).toBe(state)
    expect(shopReducer(state, { ...add, quantity: 1.5 })).toBe(state)
  })

  it('merges repeated product-size pairs and keeps other sizes separate', () => {
    let state = first()
    state = shopReducer(state, add)
    state = shopReducer(state, { ...add, size: 8 })
    expect(state.items).toEqual([
      { productId: 'high-street', size: 7, quantity: 2 },
      { productId: 'high-street', size: 8, quantity: 1 },
    ])
  })

  it('merges an edited size into an existing size without losing quantity', () => {
    const state = shopReducer(first(), { ...add, size: 8, quantity: 2 })
    const next = shopReducer(state, { type: 'cart/size', item: state.items[0], size: 8 })
    expect(next.items).toEqual([{ productId: 'high-street', size: 8, quantity: 3 }])
    expect(shopReducer(next, { type: 'cart/size', item: next.items[0], size: 5 })).toBe(next)
  })

  it('preserves both lines if a size merge would exceed the quantity limit', () => {
    const state = shopReducer(first(), { ...add, size: 8, quantity: MAX_QUANTITY })
    expect(shopReducer(state, { type: 'cart/size', item: state.items[0], size: 8 })).toBe(state)
  })

  it('accepts quantity changes and removes the final line', () => {
    const state = first()
    const next = shopReducer(state, { type: 'cart/quantity', item: state.items[0], quantity: 3 })
    expect(next.items[0].quantity).toBe(3)
    expect(shopReducer(next, { type: 'cart/remove', item: next.items[0] }).items).toEqual([])
  })

  it('replaces an applied coupon and invalidates it when the quantity falls below its minimum', () => {
    let state = shopReducer(first(), add)
    state = shopReducer(state, { type: 'coupon/apply', code: 'KICKS100' })
    expect(state.couponCode).toBe('KICKS100')
    state = shopReducer(state, { type: 'coupon/apply', code: ' welcome200 ' })
    expect(state.couponCode).toBe('WELCOME200')
    expect(shopReducer(state, { type: 'coupon/apply', code: 'AFTERHOURS' })).toBe(state)
    state = shopReducer(state, { type: 'cart/quantity', item: state.items[0], quantity: 1 })
    expect(state.couponCode).toBeNull()
  })

  it('removes coupons when the last item is deleted or the expiry date passes', () => {
    const state = shopReducer(first(), { type: 'coupon/apply', code: 'SOLE15' })
    expect(shopReducer(state, { type: 'cart/remove', item: state.items[0] }).couponCode).toBeNull()
    expect(shopReducer(state, { type: 'date/sync', day: '2028-01-01' }).couponCode).toBeNull()
  })

  it('restores valid cart data and ignores broken storage and entries', () => {
    const raw = JSON.stringify({
      items: [{ ...first().items[0], ignored: 'unused' }, first().items[0], { productId: 'unknown', size: 9, quantity: 4 }, {}],
      couponCode: '  sole15 ',
    })
    expect(hydrateShop(raw, day)).toMatchObject({
      items: [{ productId: 'high-street', size: 7, quantity: 2 }],
      couponCode: 'SOLE15',
    })
    expect(hydrateShop(raw, '2028-01-01').couponCode).toBeNull()
    expect(hydrateShop('bad JSON', day).items).toEqual([])
  })
})

describe('completed order', () => {
  const complete: ShopAction = {
    type: 'order/complete',
    id: 'SD-0123456789AB',
    placedAt: '2026-12-17T14:10:00.000Z',
    receipt: { method: 'upi', label: 'UPI' },
  }

  it('keeps the original snapshot, ignores duplicate completion and closes the paid bag exactly once', () => {
    const before = shopReducer(first(), { type: 'coupon/apply', code: 'SOLE15' })
    const paid = shopReducer(before, complete)
    expect(paid.order).toMatchObject({ pricing: { payable: 898 }, deliveryDate: '2026-12-21T14:10:00.000Z' })
    expect(shopReducer(paid, complete)).toBe(paid)
    expect(shopReducer(initialState(day), complete).order).toBeNull()
    const cleared = shopReducer(paid, { type: 'order/continue' })
    expect(cleared.items).toEqual([])
    expect(cleared.couponCode).toBeNull()
    const later = shopReducer(cleared, { ...add, size: 9 })
    expect(later.order).toBe(paid.order)
    expect(later.order?.items[0].size).toBe(7)
    expect(shopReducer(later, { type: 'order/continue' })).toBe(later)
    expect(hydrateShop(JSON.stringify(paid), day).order).toEqual(paid.order)
  })
})
