import { createContext, useContext, useEffect, useState } from 'react'

const OrdersContext = createContext(null)
const KEY = 'orders'

function load() {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(orders))
  }, [orders])

  // Boshqa oynada o'zgarsa, shu yerda ham yangilanadi
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEY) setOrders(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const placeOrder = ({ table, items, total }) => {
    const number = orders.reduce((max, o) => Math.max(max, o.number), 0) + 1
    const order = {
      id: Date.now(),
      number,
      table,
      items,
      total,
      status: 'yangi',
      createdAt: new Date().toISOString(),
    }
    setOrders((prev) => [...prev, order])
    return order
  }

  const updateStatus = (id, status) =>
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))

  return (
    <OrdersContext.Provider value={{ orders, placeOrder, updateStatus }}>
      {children}
    </OrdersContext.Provider>
  )
}

export const useOrders = () => useContext(OrdersContext)