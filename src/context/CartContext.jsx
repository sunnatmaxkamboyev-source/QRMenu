import { createContext, useContext, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])

  const addToCart = (item) =>
    setCart((prev) => {
      const found = prev.find((i) => i.id === item.id)
      if (found) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
      }
      return [
        ...prev,
        { id: item.id, name: item.name, price: item.price, image: item.image, qty: 1 },
      ]
    })

  const decrease = (id) =>
    setCart((prev) =>
      prev.flatMap((i) => {
        if (i.id !== id) return [i]
        return i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : []
      })
    )

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id))

  const clearCart = () => setCart([])

  const totalCount = cart.reduce((sum, i) => sum + i.qty, 0)
  const totalPrice = cart.reduce((sum, i) => sum + i.qty * i.price, 0)

  return (
    <CartContext.Provider
      value={{ cart, addToCart, decrease, removeFromCart, clearCart, totalCount, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)