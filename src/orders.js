import { api } from './api'

// Serverdan kelgan _id ni id ga o'zgartiramiz
const normalizeOrder = (o) => ({
  id: o._id,
  number: o.number,
  table: o.table,
  items: o.items,
  total: o.total,
  status: o.status,
  createdAt: o.createdAt,
})

// Mijoz buyurtma beradi. Faqat taom ID va soni yuboriladi, narxni server hisoblaydi
export async function createOrder(table, cart) {
  const data = await api.post('/api/orders', {
    table,
    items: cart.map((i) => ({ itemId: i.id, qty: i.qty })),
  })
  return normalizeOrder(data)
}

// Bitta buyurtma holati (mijoz cheki uchun)
export async function fetchOrder(id) {
  return normalizeOrder(await api.get(`/api/orders/${id}`))
}

// Bugungi buyurtmalar (faqat oshxona)
export async function fetchKitchenOrders() {
  const list = await api.get('/api/orders', { auth: true })
  return list.map(normalizeOrder)
}

// Holatni o'zgartirish (faqat oshxona)
export async function setOrderStatus(id, status) {
  return normalizeOrder(await api.patch(`/api/orders/${id}/status`, { status }, { auth: true }))
}