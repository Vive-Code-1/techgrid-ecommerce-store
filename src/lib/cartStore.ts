import { createContext, useContext } from 'react'
import type { CartItem } from './types'

export interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  total: number
  itemCount: number
}

export const CartContext = createContext<CartStore>({
  items: [],
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  total: 0,
  itemCount: 0,
})

export const useCart = () => useContext(CartContext)

export function getCartFromStorage(): CartItem[] {
  try {
    const stored = localStorage.getItem('tg_cart')
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function saveCartToStorage(items: CartItem[]) {
  localStorage.setItem('tg_cart', JSON.stringify(items))
}

export function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

export function calculateItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0)
}
