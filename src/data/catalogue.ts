import records from './products.json'
import type { Product } from '../types/shop'

export const products = records as Product[]
export const productById: ReadonlyMap<string, Product> = new Map(products.map((product) => [product.id, product]))
export const categories = [...new Set(products.map(({ category }) => category))].sort()
export const sizes = [...new Set(products.flatMap((product) => product.sizes))].sort((a, b) => a - b)
