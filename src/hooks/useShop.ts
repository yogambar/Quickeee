import { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'

export function useShop() {
  const shop = useContext(ShopContext)
  if (!shop) throw new Error('ShopProvider must wrap the shopping flow')
  return shop
}
