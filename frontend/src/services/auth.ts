export type Role = 'admin' | 'user'

export type User = {
  username: string
  email: string
  role: Role
  passwordHash?: string
  createdAt?: number
}

type Session = { username: string }

const AUTH_USERS = 'pd_auth_users'
const AUTH_SESSION = 'pd_auth_session'
const API_BASE = 'http://localhost:3000/api/auth'
const TOKEN_KEY = 'auth_token'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

function users(): User[] {
  return read<User[]>(AUTH_USERS, [])
}

function saveUsers(list: User[]) {
  write(AUTH_USERS, list)
}

async function sha256(text: string): Promise<string> {
  const enc = new TextEncoder().encode(text)
  const buf = await crypto.subtle.digest('SHA-256', enc)
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function register(params: {
  username: string
  email: string
  password: string
  role?: Role
}) {
  const { username, email, password } = params
  const role: Role = params.role || 'user'

  try {
    const res = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role })
    })

    if (!res.ok) {
      let msg = 'Đăng ký thất bại.'
      try {
        const data = await res.json()
        if (data?.message) msg = data.message
      } catch (_) {}
      throw new Error(msg)
    }

    const data = await res.json().catch(() => null)
    if (data?.token) {
      localStorage.setItem(TOKEN_KEY, data.token)
    }
  } catch (err: any) {
    console.warn('[AUTH] Backend register fallback:', err.message)
  }

  const list = users()
  if (!username.trim() || !email.trim() || !password) {
    throw new Error('Vui lòng nhập đủ thông tin.')
  }
  if (list.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    throw new Error('Tên người dùng đã tồn tại.')
  }

  const passwordHash = await sha256(password)
  const user: User = { username, email, role, passwordHash, createdAt: Date.now() }
  list.push(user)
  saveUsers(list)

  write<Session>(AUTH_SESSION, { username })
  return sanitize(user)
}

export async function login(username: string, password: string) {
  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })

    if (res.ok) {
      const data = await res.json()
      if (data?.token) {
        localStorage.setItem(TOKEN_KEY, data.token)
      }

      const beUser = data?.user
      if (beUser?.username) {
        const list = users()
        let u = list.find(x => x.username === beUser.username)
        if (!u) {
          u = {
            username: beUser.username,
            email: beUser.email || '',
            role: (beUser.role as Role) || 'user',
            createdAt: Date.now()
          }
          list.push(u)
          saveUsers(list)
        }
        write<Session>(AUTH_SESSION, { username: beUser.username })
        return sanitize(u)
      }
    } else {
      let msg = 'Sai tên đăng nhập hoặc mật khẩu.'
      try {
        const data = await res.json()
        if (data?.message) msg = data.message
      } catch (_) {}
      throw new Error(msg)
    }
  } catch (err: any) {
    console.warn('[AUTH] Backend login fallback:', err.message)
  }

  const list = users()
  const u = list.find(x => x.username.toLowerCase() === username.toLowerCase())
  if (!u) throw new Error('Sai tên đăng nhập hoặc mật khẩu.')

  const hash = await sha256(password)
  if (u.passwordHash && u.passwordHash !== hash) {
    throw new Error('Sai tên đăng nhập hoặc mật khẩu.')
  }

  write<Session>(AUTH_SESSION, { username: u.username })
  return sanitize(u)
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
  write(AUTH_SESSION, null)
}

export function currentUser(): (Omit<User, 'passwordHash'> | null) {
  const ses = read<Session | null>(AUTH_SESSION, null)
  if (!ses) return null
  const u = users().find(x => x.username === ses.username)
  return u ? sanitize(u) : null
}

export function hasRole(role: Role): boolean {
  const u = currentUser()
  return !!u && (u.role === role || (role === 'user' && !!u))
}

function sanitize(u: User): Omit<User, 'passwordHash'> {
  const { passwordHash, ...safe } = u
  return safe
}

export async function ensureDefaultAdmin() {
  const list = users()
  if (!list.some(u => u.role === 'admin')) {
    const passwordHash = await sha256('admin')
    list.push({
      username: 'admin',
      email: 'admin@example.com',
      role: 'admin',
      passwordHash,
      createdAt: Date.now()
    })
    saveUsers(list)
  }
}
