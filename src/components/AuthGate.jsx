import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react'

const ROLE_KEY = 'staff-role'

export default function AuthGate({ role, title, Icon, credentials, children }) {
  const [loggedIn, setLoggedIn] = useState(() => {
    try {
      return localStorage.getItem(ROLE_KEY) === role
    } catch {
      return false
    }
  })
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const logout = () => {
    try {
      if (localStorage.getItem(ROLE_KEY) === role) localStorage.removeItem(ROLE_KEY)
    } catch {
      // ignore
    }
    setPassword('')
    setLoggedIn(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (username === credentials.username && password === credentials.password) {
      try {
        // Bitta brauzerda bir vaqtda faqat bitta rol: oldingisi o'zi almashadi
        localStorage.setItem(ROLE_KEY, role)
      } catch {
        // ignore
      }
      setError('')
      setLoggedIn(true)
    } else {
      setError("Login yoki parol noto'g'ri")
    }
  }

  if (loggedIn) return children(logout)

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,163,91,0.18),transparent_60%)]" />

      <form
        onSubmit={handleSubmit}
        className="relative bg-card border border-line w-full max-w-sm rounded-3xl shadow-2xl p-7 space-y-4"
      >
        <div className="flex flex-col items-center gap-2 pb-2">
          <div className="w-16 h-16 rounded-full border border-gold/60 bg-card2 flex items-center justify-center">
            <Icon className="w-8 h-8 text-gold" />
          </div>
          <h1 className="font-display text-2xl text-cream">{title}</h1>
          <div className="h-px w-12 bg-gold/60" />
          <p className="text-sm text-mute">Kirish uchun login va parolni kiriting</p>
        </div>

        <div className="relative">
          <User className="w-5 h-5 text-mute absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Login"
            autoComplete="username"
            className="w-full bg-card2 border border-line text-cream placeholder:text-mute rounded-xl pl-11 pr-4 py-3 outline-none focus:border-gold transition"
          />
        </div>

        <div className="relative">
          <Lock className="w-5 h-5 text-mute absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Parol"
            autoComplete="current-password"
            className="w-full bg-card2 border border-line text-cream placeholder:text-mute rounded-xl pl-11 pr-12 py-3 outline-none focus:border-gold transition"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-mute hover:text-gold"
            aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          className="w-full bg-gold text-ink py-3 rounded-xl font-semibold hover:bg-gold-soft active:scale-[0.99] transition"
        >
          Kirish
        </button>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 text-sm text-gold-soft hover:text-gold font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Saytga qaytish
        </Link>
      </form>
    </div>
  )
}