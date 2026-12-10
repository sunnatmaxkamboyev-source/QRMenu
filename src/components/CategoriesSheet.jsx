import { useState } from 'react'
import { X, Trash2, Plus } from 'lucide-react'
import { useMenu } from '../context/MenuContext'

export default function CategoriesSheet({ open, onClose }) {
  const { categories, items, addCategory, deleteCategory } = useMenu()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!open) return null

  const list = categories.filter((c) => c.id !== 'all')
  const countOf = (id) => items.filter((i) => i.category === id).length

  const handleAdd = async (e) => {
    e.preventDefault()
    if (busy) return

    const n = name.trim()
    if (!n) return setError('Kategoriya nomini kiriting')
    if (list.some((c) => c.name.toLowerCase() === n.toLowerCase())) {
      return setError('Bunday kategoriya allaqachon bor')
    }

    setBusy(true)
    try {
      await addCategory(n)
      setName('')
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (c) => {
    if (busy) return

    const count = countOf(c.id)
    if (count > 0) {
      setError(
        `"${c.name}" ichida ${count} ta taom bor. Avval ularni boshqa kategoriyaga o'tkazing yoki o'chiring`
      )
      return
    }
    if (!window.confirm(`"${c.name}" kategoriyasini o'chirasizmi?`)) return

    setBusy(true)
    try {
      await deleteCategory(c.id)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleClose = () => {
    setError('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative bg-card border border-line w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-line">
          <h2 className="font-display text-xl text-cream">Kategoriyalar</h2>
          <button onClick={handleClose} className="p-2 rounded-full hover:bg-card2">
            <X className="w-5 h-5 text-mute" />
          </button>
        </div>

        <form onSubmit={handleAdd} className="p-4 flex gap-2 border-b border-line">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Yangi kategoriya nomi"
            className="flex-1 min-w-0 bg-card2 border border-line text-cream placeholder:text-mute rounded-xl px-4 py-3 outline-none focus:border-gold transition"
          />
          <button
            type="submit"
            disabled={busy}
            className="bg-gold text-ink px-4 rounded-xl flex items-center gap-1 font-semibold hover:bg-gold-soft transition disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            Qo'shish
          </button>
        </form>

        {error && <p className="px-4 pt-3 text-sm text-red-400">{error}</p>}

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {list.length === 0 && <p className="text-center text-mute py-6">Kategoriya yo'q</p>}
          {list.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between bg-card2 border border-line rounded-xl px-4 py-3"
            >
              <div>
                <p className="font-semibold text-cream">{c.name}</p>
                <p className="text-xs text-mute">{countOf(c.id)} ta taom</p>
              </div>
              <button onClick={() => handleDelete(c)} disabled={busy} className="p-2">
                <Trash2 className="w-5 h-5 text-red-400" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}