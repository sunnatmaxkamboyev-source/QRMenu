import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, imageUrl } from '../api'

const MenuContext = createContext(null)

const ALL = { id: 'all', name: 'Hammasi' }
const REFRESH_MS = 60000

// Serverdan kelgan _id ni id ga o'zgartiramiz, shunda komponentlar o'zgarmaydi
const normCategory = (c) => ({ id: c._id, name: c.name })

const normItem = (i) => ({
  id: i._id,
  name: i.name,
  category: i.category,
  price: i.price,
  desc: i.desc || '',
  image: imageUrl(i.image), // ko'rsatish uchun to'liq manzil
  imagePath: i.image || '', // serverga yuborish uchun asl manzil
})

export function MenuProvider({ children }) {
  const [cats, setCats] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    try {
      const [c, i] = await Promise.all([api.get('/api/categories'), api.get('/api/items')])
      setCats(c.map(normCategory))
      setItems(i.map(normItem))
      setError('')
    } catch (err) {
      // Orqa fonda yangilash xato bersa, eski ma'lumot ko'rinib turaveradi
      if (!silent) setError(err.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const timer = setInterval(() => load({ silent: true }), REFRESH_MS)
    return () => clearInterval(timer)
  }, [load])

  // Serverga yozgandan keyin ro'yxatni yangilab olamiz
  const run = async (fn) => {
    const result = await fn()
    await load({ silent: true })
    return result
  }

  const addItem = (data) => run(() => api.post('/api/items', data, { auth: true }))
  const updateItem = (id, data) => run(() => api.put(`/api/items/${id}`, data, { auth: true }))
  const deleteItem = (id) => run(() => api.delete(`/api/items/${id}`, { auth: true }))

  const addCategory = (name) => run(() => api.post('/api/categories', { name }, { auth: true }))
  const deleteCategory = (id) => run(() => api.delete(`/api/categories/${id}`, { auth: true }))

  return (
    <MenuContext.Provider
      value={{
        categories: [ALL, ...cats],
        items,
        loading,
        error,
        reload: () => load(),
        addItem,
        updateItem,
        deleteItem,
        addCategory,
        deleteCategory,
      }}
    >
      {children}
    </MenuContext.Provider>
  )
}

export const useMenu = () => useContext(MenuContext)