import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChefHat, LogOut, Home, Armchair, Clock, WifiOff, X } from 'lucide-react'
import { fetchKitchenOrders, setOrderStatus } from '../orders'
import AuthGate from '../components/AuthGate'

const POLL_MS = 5000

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
  const [orders, setOrders] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [connError, setConnError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState('')
  const [tab, setTab] = useState('yangi')
  const [now, setNow] = useState(Date.now())

  const seen = useRef(null)

  const refresh = useCallback(async () => {
    try {
      const list = await fetchKitchenOrders()
      setOrders(list)
      setConnError('')
      setLoaded(true)
    } catch (err) {
      // 401 bo'lsa api.js o'zi tizimdan chiqaradi
      if (err.status !== 401) setConnError(err.message)
    }
  }, [])

  // Buyurtmalarni har 5 soniyada serverdan olib turish
  useEffect(() => {
    refresh()
    const t = setInterval(refresh, POLL_MS)
    return () => clearInterval(t)
  }, [refresh])

  // Vaqtni yangilab turish
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])

  // Yangi buyurtma kelsa ovoz chiqarish (birinchi yuklanishda chiqarmaymiz)
  useEffect(() => {
    if (!loaded) return
    if (seen.current) {
      const hasNew = orders.some((o) => o.status === 'yangi' && !seen.current.has(o.id))
      if (hasNew) beep()
    }
    seen.current = new Set(orders.map((o) => o.id))
  }, [orders, loaded])

  const changeStatus = async (id, status) => {
    if (busyId) return

    if (status === 'bekor' && !window.confirm('Buyurtmani bekor qilasizmi?')) return

    setBusyId(id)
    setNotice('')
    try {
      await setOrderStatus(id, status)
    } catch (err) {
      setNotice(
        err.status === 409
          ? "Buyurtma holati allaqachon o'zgargan. Ro'yxat yangilandi"
          : err.message
      )
    } finally {
      await refresh()
      setBusyId(null)
    }
  }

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

      {/* Server bilan aloqa uzilsa, buyurtma o'tkazib yuborilmasligi uchun ogohlantiramiz */}
      {connError && (
        <div className="bg-red-500/15 border-b border-red-400/30 text-red-200">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-2 text-sm font-medium">
            <WifiOff className="w-4 h-4 shrink-0" />
            Yangi buyurtmalar kelmayapti: {connError}. Qayta urinilmoqda...
          </div>
        </div>
      )}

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

      {notice && (
        <div className="max-w-5xl mx-auto px-4 pt-4">
          <div className="flex items-start justify-between gap-3 bg-red-500/10 border border-red-400/30 text-red-300 rounded-xl px-4 py-3 text-sm">
            <span>{notice}</span>
            <button onClick={() => setNotice('')} aria-label="Yopish">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {!loaded && !connError && (
          <p className="col-span-full text-center text-mute py-20">Yuklanmoqda...</p>
        )}

        {loaded && shown.length === 0 && (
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
                  onClick={() => changeStatus(o.id, 'tayyorlanmoqda')}
                  disabled={busyId === o.id}
                  className="flex-1 bg-gold text-ink py-3 rounded-xl font-semibold hover:bg-gold-soft active:scale-[0.99] transition disabled:opacity-60"
                >
                  Qabul qilish
                </button>
                <button
                  onClick={() => changeStatus(o.id, 'bekor')}
                  disabled={busyId === o.id}
                  className="px-4 border border-red-400/50 text-red-300 hover:bg-red-500/10 rounded-xl font-semibold transition disabled:opacity-60"
                >
                  Bekor
                </button>
              </div>
            )}

            {o.status === 'tayyorlanmoqda' && (
              <button
                onClick={() => changeStatus(o.id, 'tayyor')}
                disabled={busyId === o.id}
                className="w-full bg-emerald-500 text-ink py-3 rounded-xl font-semibold hover:bg-emerald-400 active:scale-[0.99] transition disabled:opacity-60"
              >
                Tayyor
              </button>
            )}

            {o.status === 'tayyor' && (
              <button
                onClick={() => changeStatus(o.id, 'topshirildi')}
                disabled={busyId === o.id}
                className="w-full bg-sky-400 text-ink py-3 rounded-xl font-semibold hover:bg-sky-300 active:scale-[0.99] transition disabled:opacity-60"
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
    <AuthGate role="kitchen" title="Oshxona paneli" Icon={ChefHat}>
      {(logout) => <Panel onLogout={logout} />}
    </AuthGate>
  )
}