import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChefHat, LogOut, Home, Armchair, Clock } from 'lucide-react'
import { useOrders } from '../context/OrdersContext'
import { KITCHEN_LOGIN } from '../data/config'
import AuthGate from '../components/AuthGate'

function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    gain.gain.value = 0.2
    osc.start()
    osc.stop(ctx.currentTime + 0.3)
  } catch {
    // ovoz chiqmasa ham muammo emas
  }
}

function timeAgo(iso, now) {
  const min = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000))
  if (min < 1) return 'hozirgina'
  if (min < 60) return `${min} daqiqa oldin`
  return `${Math.floor(min / 60)} soat oldin`
}

const TABS = [
  { id: 'yangi', name: 'Yangi' },
  { id: 'tayyorlanmoqda', name: 'Tayyorlanmoqda' },
  { id: 'tayyor', name: 'Tayyor' },
]

function Panel({ onLogout }) {
  const { orders, updateStatus } = useOrders()
  const [tab, setTab] = useState('yangi')
  const [now, setNow] = useState(Date.now())

  const newCount = orders.filter((o) => o.status === 'yangi').length
  const prevNew = useRef(newCount)

  // Vaqtni yangilab turish
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])

  // Yangi buyurtma kelsa ovoz chiqarish
  useEffect(() => {
    if (newCount > prevNew.current) beep()
    prevNew.current = newCount
  }, [newCount])

  const countOf = (status) => orders.filter((o) => o.status === status).length

  const shown = orders
    .filter((o) => o.status === tab)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

  return (
    <div className="min-h-screen bg-ink text-cream">
      <header className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,163,91,0.15),transparent_65%)]" />
        <div className="relative max-w-5xl mx-auto px-4 py-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full border border-gold/60 bg-card flex items-center justify-center">
              <ChefHat className="w-6 h-6 text-gold" />
            </div>
            <div>
              <p className="text-[11px] tracking-[0.3em] uppercase text-gold">Boshqaruv</p>
              <h1 className="font-display text-xl sm:text-2xl text-cream leading-tight">
                Oshxona paneli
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
        <div className="max-w-5xl mx-auto flex gap-2 overflow-x-auto no-scrollbar px-4 py-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-medium flex items-center gap-2 transition ${
                tab === t.id
                  ? 'bg-gold text-ink'
                  : 'border border-line text-mute hover:border-gold/50 hover:text-cream'
              }`}
            >
              {t.name}
              <span
                className={`min-w-5 h-5 px-1.5 rounded-full text-xs font-semibold flex items-center justify-center ${
                  tab === t.id ? 'bg-ink text-gold-soft' : 'bg-card2 text-cream'
                }`}
              >
                {countOf(t.id)}
              </span>
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-5xl mx-auto p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {shown.length === 0 && (
          <p className="col-span-full text-center text-mute py-20">Buyurtma yo'q</p>
        )}

        {shown.map((o) => (
          <div
            key={o.id}
            className="bg-card border border-line rounded-2xl p-4 flex flex-col gap-3 hover:border-gold/40 transition"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-3xl text-gold-soft">#{o.number}</p>
                <p className="flex items-center gap-1 text-sm text-mute">
                  <Clock className="w-4 h-4" />
                  {timeAgo(o.createdAt, now)}
                </p>
              </div>
              <span className="flex items-center gap-1 border border-gold/40 bg-gold/10 text-gold-soft px-3 py-1 rounded-full text-sm font-bold">
                <Armchair className="w-4 h-4" />
                Stol {o.table}
              </span>
            </div>

            <div className="border-t border-dashed border-line pt-3 space-y-1.5 flex-1">
              {o.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-cream font-medium">{it.name}</span>
                  <span className="font-bold text-gold-soft">x{it.qty}</span>
                </div>
              ))}
            </div>

            <p className="text-sm text-mute">
              Jami:{' '}
              <span className="font-semibold text-cream">
                {o.total.toLocaleString('uz-UZ')} so'm
              </span>
            </p>

            {o.status === 'yangi' && (
              <div className="flex gap-2">
                <button
                  onClick={() => updateStatus(o.id, 'tayyorlanmoqda')}
                  className="flex-1 bg-gold text-ink py-3 rounded-xl font-semibold hover:bg-gold-soft active:scale-[0.99] transition"
                >
                  Qabul qilish
                </button>
                <button
                  onClick={() => updateStatus(o.id, 'bekor')}
                  className="px-4 border border-red-400/50 text-red-300 hover:bg-red-500/10 rounded-xl font-semibold transition"
                >
                  Bekor
                </button>
              </div>
            )}

            {o.status === 'tayyorlanmoqda' && (
              <button
                onClick={() => updateStatus(o.id, 'tayyor')}
                className="w-full bg-emerald-500 text-ink py-3 rounded-xl font-semibold hover:bg-emerald-400 active:scale-[0.99] transition"
              >
                Tayyor
              </button>
            )}

            {o.status === 'tayyor' && (
              <button
                onClick={() => updateStatus(o.id, 'topshirildi')}
                className="w-full bg-sky-400 text-ink py-3 rounded-xl font-semibold hover:bg-sky-300 active:scale-[0.99] transition"
              >
                Topshirildi
              </button>
            )}
          </div>
        ))}
      </main>
    </div>
  )
}

export default function Kitchen() {
  return (
    <AuthGate
      role="kitchen"
      title="Oshxona paneli"
      Icon={ChefHat}
      credentials={KITCHEN_LOGIN}
    >
      {(logout) => <Panel onLogout={logout} />}
    </AuthGate>
  )
}