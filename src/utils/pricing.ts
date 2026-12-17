const rupee = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

export const money = (amount: number) => rupee.format(amount)

export function discountPercent(price: number, mrp: number) {
  return mrp > 0 ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0
}
