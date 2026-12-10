import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  UtensilsCrossed,
  Plus,
  ShoppingBag,
  Armchair,
  Receipt,
  ShieldCheck,
  ChefHat,
} from 'lucide-react'
import { useMenu } from '../context/MenuContext'
import { useCart } from '../context/CartContext'
import { CAFE_NAME } from '../data/config'
import CartSheet from '../components/CartSheet'
import TablePicker from '../components/TablePicker'
import ReceiptSheet from '../components/ReceiptSheet'

export default function Menu() {
  const [searchParams] = useSearchParams()

  // Tizimga kirgan xodim roli: 'admin' | 'kitchen' | null (mijoz)
  const [role] = useState(() => {
    try {
      return localStorage.getItem('staff-role')
    } catch {
      return null
    }
  })

  const [table, setTable] = useState(() => {
    const fromUrl = searchParams.get('table')
    if (fromUrl) return fromUrl
    try {
      return sessionStorage.getItem('table') || ''
    } catch {
      return ''
    }
  })
  const [pickerOpen, setPickerOpen] = useState(false)

  const [lastOrderId, setLastOrderId] = useState(() => {
    try {
      return sessionStorage.getItem('lastOrderId') || null
    } catch {
      return null
    }
  })
  const [receiptOpen, setReceiptOpen] = useState(false)

  useEffect(() => {
    try {
      if (table) sessionStorage.setItem('table', table)
    } catch {
      // ignore
    }
  }, [table])

  useEffect(() => {
    try {
      if (lastOrderId) sessionStorage.setItem('lastOrderId', lastOrderId)
    } catch {
      // ignore
    }
  }, [lastOrderId])

  const { categories, items, loading, error, reload } = useMenu()
  const { addToCart, totalCount, totalPrice } = useCart()
  const [active, setActive] = useState('all')
  const [cartOpen, setCartOpen] = useState(false)

  const shown = active === 'all' ? items : items.filter((i) => i.category === active)

  const handleOrdered = (orderId) => {
    setLastOrderId(orderId)
    setCartOpen(false)
    setReceiptOpen(true)
  }

  return (
    <div className="min-h-screen bg-ink text-cream">
      {/* Faqat tizimga kirgan xodimga ko'rinadi, mijozga umuman chiqmaydi */}
      {role === 'admin' && (
        <div className="bg-black border-b border-line">
          <div className="max-w-5xl mx-auto px-4 py-2 flex items-center justify-end">
            <Link
              to="/admin"
              className="flex items-center gap-2 border border-gold/40 text-gold-soft hover:bg-gold/10 px-4 py-1.5 rounded-full text-sm font-medium transition"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin panel
            </Link>
          </div>
        </div>
      )}

      {role === 'kitchen' && (
        <div className="bg-black border-b border-line">
          <div className="max-w-5xl mx-auto px-4 py-2 flex items-center justify-end">
            <Link
              to="/kitchen"
              className="flex items-center gap-2 border border-gold/40 text-gold-soft hover:bg-gold/10 px-4 py-1.5 rounded-full text-sm font-medium transition"
            >
              <ChefHat className="w-4 h-4" />
              Oshxona paneli
            </Link>
          </div>
        </div>
      )}

      {/* Sarlavha */}
      <header className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,163,91,0.18),transparent_65%)]" />
        <div className="relative max-w-5xl mx-auto px-4 pt-8 pb-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 shrink-0 rounded-full border border-gold/60 bg-card flex items-center justify-center">
                <UtensilsCrossed className="w-6 h-6 text-gold" />
              </div>
              <div>
                <p className="text-[11px] tracking-[0.3em] uppercase text-gold">Menyu</p>
                <h1 className="font-display text-2xl sm:text-3xl text-cream leading-tight">
                  {CAFE_NAME}
                </h1>
              </div>
            </div>

            <div className="flex flex-col items-end sm:flex-row sm:items-center gap-2">
              {lastOrderId && (
                <button
                  onClick={() => setReceiptOpen(true)}
                  className="flex items-center gap-2 bg-gold text-ink px-4 py-2 rounded-full text-sm font-semibold active:scale-95 transition"
                >
                  <Receipt className="w-4 h-4" />
                  Buyurtmam
                </button>
              )}
              {table && (
                <button
                  onClick={() => setPickerOpen(true)}
                  className="flex items-center gap-2 border border-gold/40 bg-card text-gold-soft px-4 py-2 rounded-full text-sm font-medium"
                >
                  <Armchair className="w-4 h-4" />
                  Stol {table}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Kategoriyalar */}
      <div className="sticky top-0 z-10 bg-ink/90 backdrop-blur border-b border-line">
        <div className="max-w-5xl mx-auto flex gap-2 overflow-x-auto no-scrollbar px-4 py-3">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-medium transition ${
                active === c.id
                  ? 'bg-gold text-ink'
                  : 'border border-line text-mute hover:border-gold/50 hover:text-cream'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Taomlar */}
      <main className="max-w-5xl mx-auto p-4 pb-32 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Yuklanmoqda */}
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-card border border-line rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-card2" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-2/3 bg-card2 rounded" />
                <div className="h-4 w-full bg-card2 rounded" />
                <div className="h-6 w-1/3 bg-card2 rounded" />
              </div>
            </div>
          ))}

        {/* Xato */}
        {!loading && error && (
          <div className="col-span-full text-center py-20 space-y-4">
            <p className="text-red-300">{error}</p>
            <button
              onClick={reload}
              className="bg-gold text-ink px-6 py-3 rounded-xl font-semibold hover:bg-gold-soft transition"
            >
              Qayta urinish
            </button>
          </div>
        )}

        {!loading && !error && shown.length === 0 && (
          <p className="col-span-full text-center text-mute py-20">Bu bo'limda taom yo'q</p>
        )}

        {!loading &&
          !error &&
          shown.map((item) => (
            <article
              key={item.id}
              className="group bg-card border border-line rounded-2xl overflow-hidden flex flex-col hover:border-gold/50 transition"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-card2">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <UtensilsCrossed className="w-10 h-10 text-line" />
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card to-transparent" />
              </div>

              <div className="p-4 flex flex-col flex-1">
                <h2 className="font-display text-xl text-cream">{item.name}</h2>
                <p className="text-sm text-mute mt-1 flex-1 line-clamp-2">{item.desc}</p>

                <div className="mt-4 flex items-center justify-between">
                  <p className="text-gold-soft font-semibold text-lg">
                    {item.price.toLocaleString('uz-UZ')}{' '}
                    <span className="text-xs text-mute font-normal">so'm</span>
                  </p>
                  <button
                    onClick={() => addToCart(item)}
                    aria-label={`${item.name} ni savatga qo'shish`}
                    className="w-10 h-10 rounded-full bg-gold text-ink flex items-center justify-center hover:bg-gold-soft active:scale-90 transition"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
      </main>

      {/* Pastdagi savat paneli */}
      {totalCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 z-20 bg-gradient-to-t from-ink via-ink/90 to-transparent">
          <button
            onClick={() => setCartOpen(true)}
            className="max-w-5xl mx-auto w-full bg-gold text-ink rounded-2xl px-5 py-4 flex items-center justify-between shadow-[0_8px_30px_rgba(201,163,91,0.35)] active:scale-[0.99] transition"
          >
            <span className="flex items-center gap-2 font-semibold">
              <ShoppingBag className="w-5 h-5" />
              Savat ({totalCount})
            </span>
            <span className="font-bold">{totalPrice.toLocaleString('uz-UZ')} so'm</span>
          </button>
        </div>
      )}

      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        table={table}
        onOrdered={handleOrdered}
      />

      <ReceiptSheet
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        orderId={lastOrderId}
      />

      {(!table || pickerOpen) && (
        <TablePicker
          current={table}
          onSelect={(t) => {
            setTable(t)
            setPickerOpen(false)
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  )
}