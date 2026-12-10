import { useEffect, useState } from 'react'
import { X, Clock, ChefHat, CheckCircle2, Armchair, XCircle } from 'lucide-react'
import { fetchOrder } from '../orders'
import { CAFE_NAME } from '../data/config'

const POLL_MS = 5000
const FINAL_STATUSES = ['topshirildi', 'bekor']

const STATUS = {
  yangi: {
    label: 'Tasdiqlanmoqda',
    text: 'Ofitsiant stolingizga kelib buyurtmani tasdiqlaydi',
    Icon: Clock,
    color: 'bg-gold/15 text-gold-soft border-gold/30',
  },
  tayyorlanmoqda: {
    label: 'Tayyorlanmoqda',
    text: 'Buyurtmangiz oshxonada tayyorlanyapti',
    Icon: ChefHat,
    color: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  tayyor: {
    label: 'Tayyor',
    text: 'Buyurtmangiz tayyor, tez orada olib kelinadi',
    Icon: CheckCircle2,
    color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  topshirildi: {
    label: 'Topshirildi',
    text: 'Yoqimli ishtaha!',
    Icon: CheckCircle2,
    color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  bekor: {
    label: 'Bekor qilindi',
    text: 'Buyurtma tasdiqlanmadi. Ofitsiantga murojaat qiling',
    Icon: XCircle,
    color: 'bg-red-500/15 text-red-300 border-red-500/30',
  },
}

export default function ReceiptSheet({ open, onClose, orderId }) {
  const [order, setOrder] = useState(null)
  const [problem, setProblem] = useState('') // '' | 'notfound' | 'error'

  // Chek ochiq turganda holatni har 5 soniyada serverdan olib turamiz
  useEffect(() => {
    if (!open || !orderId) return

    let stopped = false
    let timer

    const tick = async () => {
      try {
        const o = await fetchOrder(orderId)
        if (stopped) return
        setOrder(o)
        setProblem('')
        if (FINAL_STATUSES.includes(o.status)) return // yakuniy holat, to'xtaymiz
      } catch (err) {
        if (stopped) return
        if (err.status === 404 || err.status === 400) {
          setProblem('notfound')
          return
        }
        setProblem('error')
      }
      timer = setTimeout(tick, POLL_MS)
    }

    tick()

    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [open, orderId])

  if (!open) return null

  const current = order && order.id === orderId ? order : null
  const status = current ? STATUS[current.status] || STATUS.yangi : null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-card border border-line w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-line">
          <h2 className="font-display text-xl text-cream">Buyurtma cheki</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-card2">
            <X className="w-5 h-5 text-mute" />
          </button>
        </div>

        {problem === 'notfound' && (
          <p className="p-8 text-center text-mute">Buyurtma topilmadi</p>
        )}

        {!current && problem !== 'notfound' && (
          <p className="p-8 text-center text-mute">
            {problem === 'error' ? "Serverga ulanib bo'lmadi, qayta urinilmoqda..." : 'Yuklanmoqda...'}
          </p>
        )}

        {current && problem !== 'notfound' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Raqam */}
            <div className="text-center">
              <p className="text-[11px] tracking-[0.3em] uppercase text-gold">{CAFE_NAME}</p>
              <p className="text-sm text-mute mt-3">Buyurtma raqami</p>
              <p className="font-display text-5xl text-gold-soft">#{current.number}</p>
              <div className="mt-3 flex items-center justify-center gap-4 text-sm text-mute">
                <span className="flex items-center gap-1">
                  <Armchair className="w-4 h-4" />
                  Stol {current.table}
                </span>
                <span>
                  {new Date(current.createdAt).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            {/* Holat */}
            <div className={`rounded-2xl border p-4 flex items-center gap-3 ${status.color}`}>
              <status.Icon className="w-8 h-8 shrink-0" />
              <div>
                <p className="font-bold">{status.label}</p>
                <p className="text-sm opacity-80">{status.text}</p>
              </div>
            </div>

            {problem === 'error' && (
              <p className="text-xs text-red-300 text-center">
                Yangilanmayapti: serverga ulanib bo'lmadi. Qayta urinilmoqda...
              </p>
            )}

            {/* Taomlar */}
            <div className="border-t border-dashed border-line pt-4 space-y-2">
              {current.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-cream">
                    {it.name} <span className="text-mute">x{it.qty}</span>
                  </span>
                  <span className="text-gold-soft">
                    {(it.price * it.qty).toLocaleString('uz-UZ')} so'm
                  </span>
                </div>
              ))}
              <div className="flex justify-between items-baseline pt-3 border-t border-dashed border-line">
                <span className="text-mute">Jami</span>
                <span className="font-display text-xl text-gold-soft">
                  {current.total.toLocaleString('uz-UZ')} so'm
                </span>
              </div>
            </div>

            <p className="text-xs text-mute text-center">
              Ofitsiant kelganda buyurtma raqamini ayting yoki shu chekni ko'rsating
              {!FINAL_STATUSES.includes(current.status) && '. Holat avtomatik yangilanadi'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}