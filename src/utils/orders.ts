import type { CartLine, OrderSnapshot, PaymentReceipt, Pricing } from '../types/shop'

export function createOrder(id: string, placedAt: string, items: CartLine[], pricing: Pricing, payment: PaymentReceipt): OrderSnapshot {
  const delivery = new Date(placedAt)
  delivery.setUTCDate(delivery.getUTCDate() + 4)

  return {
    id,
    placedAt,
    deliveryDate: delivery.toISOString(),
    items: items.map((item) => ({ ...item, product: { ...item.product, sizes: [...item.product.sizes] } })),
    pricing: { ...pricing },
    payment: { ...payment },
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object'
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

const priceKeys = ['mrp', 'subtotal', 'productDiscount', 'couponDiscount', 'delivery', 'amountToFreeDelivery', 'savings', 'payable'] as const
const paymentMethods = ['upi', 'card', 'bank', 'cod']

export function readOrder(value: unknown): OrderSnapshot | null {
  if (!record(value)) return null
  const { id, placedAt, deliveryDate, payment, items, pricing } = value
  if (typeof id !== 'string' || !/^SD-[0-9A-F]{12}$/.test(id) || !validDate(placedAt) || !validDate(deliveryDate)) return null
  if (!record(payment) || !paymentMethods.includes(String(payment.method)) || typeof payment.label !== 'string') return null
  if (!record(pricing) || !priceKeys.every((key) => typeof pricing[key] === 'number' && Number.isFinite(pricing[key]) && pricing[key] >= 0)) return null
  if (!Array.isArray(items) || !items.length) return null

  const validItems = items.every((item: unknown) =>
    record(item) && typeof item.productId === 'string' && typeof item.size === 'number' && Number.isInteger(item.quantity) &&
    typeof item.quantity === 'number' && item.quantity > 0 && record(item.product) &&
    ['id', 'brand', 'name', 'color', 'category', 'image'].every((key) => typeof (item.product as Record<string, unknown>)[key] === 'string') &&
    typeof item.product.price === 'number' && typeof item.product.mrp === 'number' && Array.isArray(item.product.sizes),
  )
  if (!validItems) return null

  return {
    id, placedAt, deliveryDate,
    payment: { method: payment.method as PaymentReceipt['method'], label: payment.label },
    items: items as CartLine[],
    pricing: Object.fromEntries(priceKeys.map((key) => [key, pricing[key]])) as unknown as Pricing,
  }
}
