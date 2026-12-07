import { X } from 'lucide-react'
import { TABLE_COUNT, CAFE_NAME } from '../data/config'

export default function TablePicker({ current, onSelect, onClose }) {
  const tables = Array.from({ length: TABLE_COUNT }, (_, i) => String(i + 1))

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={current ? onClose : undefined}
      />

      <div className="relative bg-card border border-line rounded-3xl w-full max-w-md p-6 shadow-2xl">
        {current && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-card2"
          >
            <X className="w-5 h-5 text-mute" />
          </button>
        )}

        <p className="text-center text-[11px] tracking-[0.3em] uppercase text-gold">
          Xush kelibsiz
        </p>
        <h2 className="font-display text-2xl text-cream text-center mt-1">{CAFE_NAME}</h2>
        <div className="mx-auto my-4 h-px w-16 bg-gold/60" />
        <p className="text-mute text-center mb-5">Stolingiz raqamini tanlang</p>

        <div className="grid grid-cols-4 gap-3">
          {tables.map((t) => (
            <button
              key={t}
              onClick={() => onSelect(t)}
              className={`aspect-square rounded-2xl text-xl font-bold transition active:scale-95 ${
                current === t
                  ? 'bg-gold text-ink'
                  : 'bg-card2 border border-line text-cream hover:border-gold'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}