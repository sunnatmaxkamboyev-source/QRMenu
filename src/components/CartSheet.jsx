import { useState } from 'react'
import { X, Plus, Minus, Trash2, ShoppingBag, Armchair } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { createOrder } from '../orders'

export default function CartSheet({ open, onClose, table, onOrdered }) {
  const { cart, addToCart, decrease, removeFromCart, clearCart, totalPrice } = useCart()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!open) return null

  const handleClose = () => {
    setError('')
    onClose()
  }

  const handleSubmit = async () => {
    if (busy) return

    setBusy(true)
    setError('')
    try {
      const order = await createOrder(table, cart)
      clearCart()
      onOrdered(order.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative bg-card border border-line w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-line">
          <h2 className="font-display text-xl text-cream">Savat</h2>
          <button onClick={handleClose} className="p-2 rounded-full hover:bg-card2">
            <X className="w-5 h-5 text-mute" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="py-12 flex flex-col items-center gap-2 text-mute">
              <ShoppingBag className="w-10 h-10" />
              <p>Savat bo'sh</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-card2" />
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-cream truncate">{item.name}</p>
                  <p className="text-sm text-gold-soft">
                    {(item.price * item.qty).toLocaleString('uz-UZ')} so'm
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => decrease(item.id)}
                    className="w-8 h-8 rounded-full bg-card2 border border-line flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4 text-cream" />
                  </button>
                  <span className="w-5 text-center font-semibold text-cream">{item.qty}</span>
                  <button
                    onClick={() => addToCart(item)}
                    className="w-8 h-8 rounded-full bg-gold flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4 text-ink" />
                  </button>
                  <button onClick={() => removeFromCart(item.id)} className="p-1 ml-1">
                    <Trash2 className="w-5 h-5 text-red-400" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-4 border-t border-line space-y-3">
            <div className="flex items-center gap-2 text-gold-soft font-medium">
              <Armchair className="w-5 h-5" />
              Stol {table}
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-mute">Jami</span>
              <span className="font-display text-2xl text-gold-soft">
                {totalPrice.toLocaleString('uz-UZ')} so'm
              </span>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              onClick={handleSubmit}
              disabled={busy}
              className="w-full bg-gold text-ink py-3.5 rounded-xl font-semibold hover:bg-gold-soft active:scale-[0.99] transition disabled:opacity-60"
            >
              {busy ? 'Yuborilmoqda...' : 'Buyurtma berish'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}