const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

const TOKEN_KEY = 'staff-token'
const ROLE_KEY = 'staff-role'

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export const getRole = () => {
  try {
    return localStorage.getItem(ROLE_KEY)
  } catch {
    return null
  }
}

export function saveAuth(token, role) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(ROLE_KEY, role)
  } catch {
    // ignore
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(ROLE_KEY)
  } catch {
    // ignore
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

// Serverdan kelgan rasm manzilini to'liq manzilga aylantiradi
export const imageUrl = (path) => {
  if (!path) return ''
  return path.startsWith('http') ? path : BASE + path
}

async function request(method, path, { body, auth = false } = {}) {
  const headers = {}
  const isForm = body instanceof FormData

  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'

  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError("Serverga ulanib bo'lmadi. Internetni tekshiring", 0)
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    // javob JSON bo'lmasa ham davom etamiz
  }

  if (!res.ok) {
    // Token yaroqsiz yoki muddati tugagan: tizimdan chiqaramiz
    if (res.status === 401 && auth) {
      clearAuth()
      window.dispatchEvent(new Event('auth:expired'))
    }
    throw new ApiError(data?.message || 'Xatolik yuz berdi', res.status)
  }

  return data
}

export const api = {
  get: (path, opts) => request('GET', path, opts),
  post: (path, body, opts) => request('POST', path, { ...opts, body }),
  put: (path, body, opts) => request('PUT', path, { ...opts, body }),
  patch: (path, body, opts) => request('PATCH', path, { ...opts, body }),
  delete: (path, opts) => request('DELETE', path, opts),
}