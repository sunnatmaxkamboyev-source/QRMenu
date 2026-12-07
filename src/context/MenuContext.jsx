import { createContext, useContext, useEffect, useState } from 'react'
import { items as defaultItems } from '../data/menu'

const MenuContext = createContext(null)
const ITEMS_KEY = 'menu-items'
const CATS_KEY = 'menu-categories'

const ALL = { id: 'all', name: 'Hammasi' }

const defaultCategories = [
  { id: 'taomlar', name: 'Taomlar' },
  { id: 'kabob', name: 'Kabob' },
  { id: 'salat', name: 'Salatlar' },
  { id: 'desert', name: 'Desertlar' },
  { id: 'ichimliklar', name: 'Ichimliklar' },
  { id: 'salqin', name: 'Salqin ichimliklar' },
]

function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // xotira to'lgan bo'lsa ham sayt ishlayveradi
  }
}

export function MenuProvider({ children }) {
  const [items, setItems] = useState(() => load(ITEMS_KEY, defaultItems))
  const [cats, setCats] = useState(() => load(CATS_KEY, defaultCategories))

  useEffect(() => save(ITEMS_KEY, items), [items])
  useEffect(() => save(CATS_KEY, cats), [cats])

  // Boshqa oynada (masalan admin) o'zgarsa, shu yerda ham yangilanadi
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === ITEMS_KEY) setItems(load(ITEMS_KEY, defaultItems))
      if (e.key === CATS_KEY) setCats(load(CATS_KEY, defaultCategories))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addItem = (item) => setItems((prev) => [...prev, { ...item, id: Date.now() }])

  const updateItem = (id, data) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)))

  const deleteItem = (id) => setItems((prev) => prev.filter((i) => i.id !== id))

  const addCategory = (name) =>
    setCats((prev) => [...prev, { id: 'c' + Date.now(), name }])

  const deleteCategory = (id) => setCats((prev) => prev.filter((c) => c.id !== id))

  return (
    <MenuContext.Provider
      value={{
        categories: [ALL, ...cats],
        items,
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