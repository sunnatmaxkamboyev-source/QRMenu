import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  LogOut,
  Home,
  Tags,
  Plus,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  UtensilsCrossed,
} from 'lucide-react'
import { useMenu } from '../context/MenuContext'
import { ADMIN_LOGIN } from '../data/config'
import AuthGate from '../components/AuthGate'
import CategoriesSheet from '../components/CategoriesSheet'

// Rasmni kichraytirib, jpg qilib saqlash
function fileToDataUrl(file, maxSize = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const inputClass =
  'mt-1 w-full bg-card2 border border-line text-cream placeholder:text-mute rounded-xl px-4 py-3 outline-none focus:border-gold transition [color-scheme:dark]'

function ItemForm({ item, categories, onSave, onClose }) {
  const [form, setForm] = useState({
    name: item?.name || '',
    category: item?.category || categories[0]?.id || '',
    price: item?.price ?? '',
    desc: item?.desc || '',
    image: item?.image || '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    try {
      const dataUrl = await fileToDataUrl(file)
      set('image', dataUrl)
      setError('')
    } catch {
      setError("Rasmni o'qib bo'lmadi, boshqa rasm tanlang")
    }
    setLoading(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Taom nomini kiriting')
    if (!form.category) return setError("Kategoriya tanlang. Avval kategoriya qo'shing")
    if (!form.price || Number(form.price) <= 0) return setError("Narxni to'g'ri kiriting")
    onSave({
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      desc: form.desc.trim(),
      image: form.image,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <form
        onSubmit={handleSubmit}
        className="relative bg-card border border-line w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between p-4 border-b border-line">
          <h2 className="font-display text-xl text-cream">
            {item ? 'Taomni tahrirlash' : "Taom qo'shish"}
          </h2>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-card2">
            <X className="w-5 h-5 text-mute" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Rasm */}
          <div>
            <label className="text-sm font-medium text-gold-soft">Rasm (jpg)</label>
            <label className="mt-1 block cursor-pointer">
              {form.image ? (
                <img
                  src={form.image}
                  alt=""
                  className="w-full aspect-[4/3] object-cover rounded-2xl border border-line"
                />
              ) : (
                <div className="w-full aspect-[4/3] rounded-2xl border-2 border-dashed border-line bg-card2 flex flex-col items-center justify-center gap-2 text-gold hover:border-gold/60 transition">
                  <ImagePlus className="w-8 h-8" />
                  <span className="text-sm">{loading ? 'Yuklanmoqda...' : 'Rasm tanlash'}</span>
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFile}
                className="hidden"
              />
            </label>
            {form.image && (
              <p className="text-xs text-mute mt-1">Rasmni almashtirish uchun ustiga bosing</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gold-soft">Nomi</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Masalan: Osh"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gold-soft">Kategoriya</label>
            <select
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              className={inputClass}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gold-soft">Narxi (so'm)</label>
            <input
              type="number"
              inputMode="numeric"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
              placeholder="Masalan: 45000"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gold-soft">Tavsif</label>
            <textarea
              value={form.desc}
              onChange={(e) => set('desc', e.target.value)}
              rows={2}
              placeholder="Qisqacha ma'lumot"
              className={`${inputClass} resize-none`}
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>

        <div className="p-4 border-t border-line">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold text-ink py-3 rounded-xl font-semibold hover:bg-gold-soft active:scale-[0.99] transition disabled:opacity-60"
          >
            Saqlash
          </button>
        </div>
      </form>
    </div>
  )
}

function Panel({ onLogout }) {
  const { categories, items, addItem, updateItem, deleteItem } = useMenu()
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [filter, setFilter] = useState('all')
  const [catsOpen, setCatsOpen] = useState(false)

  const realCategories = categories.filter((c) => c.id !== 'all')
  const categoryName = (id) => realCategories.find((c) => c.id === id)?.name || id

  const shown = filter === 'all' ? items : items.filter((i) => i.category === filter)

  const handleSave = (data) => {
    if (editing === 'new') addItem(data)
    else updateItem(editing.id, data)
    setEditing(null)
  }

  const handleDelete = (item) => {
    if (window.confirm(`"${item.name}" ni o'chirasizmi?`)) deleteItem(item.id)
  }

  return (
    <div className="min-h-screen bg-ink text-cream">
      <header className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,163,91,0.15),transparent_65%)]" />
        <div className="relative max-w-5xl mx-auto px-4 py-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full border border-gold/60 bg-card flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-gold" />
            </div>
            <div>
              <p className="text-[11px] tracking-[0.3em] uppercase text-gold">Boshqaruv</p>
              <h1 className="font-display text-xl sm:text-2xl text-cream leading-tight">
                Admin panel
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex items-center gap-2 border border-gold/40 text-gold-soft hover:bg-gold/10 px-4 py-2 rounded-full text-sm font-medium transition"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Saytga qaytish</span>
            </Link>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 border border-line text-mute hover:text-cream hover:border-mute px-4 py-2 rounded-full text-sm font-medium transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Chiqish</span>
            </button>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-10 bg-ink/90 backdrop-blur border-b border-line">
        <div className="max-w-5xl mx-auto flex items-center gap-2 px-4 py-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar flex-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setFilter(c.id)}
                className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-medium transition ${
                  filter === c.id
                    ? 'bg-gold text-ink'
                    : 'border border-line text-mute hover:border-gold/50 hover:text-cream'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCatsOpen(true)}
            className="shrink-0 flex items-center gap-2 border border-gold/40 text-gold-soft hover:bg-gold/10 px-4 py-2 rounded-full text-sm font-semibold transition"
          >
            <Tags className="w-4 h-4" />
            <span className="hidden sm:inline">Kategoriyalar</span>
          </button>

          <button
            onClick={() => setEditing('new')}
            className="shrink-0 flex items-center gap-2 bg-gold text-ink hover:bg-gold-soft px-4 py-2 rounded-full text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Taom qo'shish</span>
          </button>
        </div>
      </div>

      <main className="max-w-5xl mx-auto p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {shown.length === 0 && (
          <p className="col-span-full text-center text-mute py-20">Taom yo'q</p>
        )}

        {shown.map((item) => (
          <div
            key={item.id}
            className="bg-card border border-line rounded-2xl overflow-hidden flex flex-col hover:border-gold/40 transition"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-card2">
              {item.image ? (
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <UtensilsCrossed className="w-10 h-10 text-line" />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card to-transparent" />
              <span className="absolute top-3 left-3 text-xs bg-ink/80 backdrop-blur border border-gold/40 text-gold-soft px-3 py-1 rounded-full">
                {categoryName(item.category)}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col gap-1">
              <h2 className="font-display text-xl text-cream">{item.name}</h2>
              <p className="text-sm text-mute flex-1 line-clamp-2">{item.desc}</p>
              <p className="text-gold-soft font-semibold text-lg mt-2">
                {item.price.toLocaleString('uz-UZ')}{' '}
                <span className="text-xs text-mute font-normal">so'm</span>
              </p>
            </div>

            <div className="p-4 pt-0 flex gap-2">
              <button
                onClick={() => setEditing(item)}
                className="flex-1 flex items-center justify-center gap-2 border border-line text-cream hover:border-gold/60 hover:text-gold-soft py-2.5 rounded-xl font-medium transition"
              >
                <Pencil className="w-4 h-4" />
                Tahrirlash
              </button>
              <button
                onClick={() => handleDelete(item)}
                aria-label="O'chirish"
                className="px-4 border border-red-400/40 text-red-300 hover:bg-red-500/10 rounded-xl transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </main>

      <CategoriesSheet open={catsOpen} onClose={() => setCatsOpen(false)} />

      {editing && (
        <ItemForm
          item={editing === 'new' ? null : editing}
          categories={realCategories}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

export default function Admin() {
  return (
    <AuthGate
      role="admin"
      title="Admin panel"
      Icon={ShieldCheck}
      credentials={ADMIN_LOGIN}
    >
      {(logout) => <Panel onLogout={logout} />}
    </AuthGate>
  )
}