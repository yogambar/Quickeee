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
