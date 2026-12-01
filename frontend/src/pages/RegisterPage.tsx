import React from 'react'
import { register } from '../services/auth'
import { useNavigate, Link } from 'react-router-dom'

export default function RegisterPage() {
  const [username, setUsername] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [showPw, setShowPw] = React.useState(false)
  const [msg, setMsg] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const nav = useNavigate()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg('')

    if (!username.trim()) return setMsg('Vui lòng nhập tên đăng nhập.')
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMsg('Email không hợp lệ.')
    if (!password || password.length < 6) return setMsg('Mật khẩu tối thiểu 6 ký tự.')
    if (password !== confirmPassword) return setMsg('Mật khẩu xác nhận không khớp.')

    try {
      setLoading(true)
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        role: 'user'
      })
      nav('/profile')
    } catch (e: any) {
      setMsg(e.message || 'Đăng ký thất bại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div className="brand-icon" style={{ width: 36, height: 36, background: 'var(--accent-gradient)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <line x1="19" y1="8" x2="19" y2="14"/>
              <line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
          </div>
          <div>
            <h2 className="auth-title">Đăng ký tài khoản</h2>
            <div className="auth-subtitle" style={{ margin: 0 }}>Tạo tài khoản công dân mới</div>
          </div>
        </div>

        {msg && (
          <div className="alert-box error">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Tên tài khoản</label>
            <input
              className="input"
              placeholder="Ví dụ: nguyenvana"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email liên hệ</label>
            <input
              className="input"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={showPw ? 'text' : 'password'}
                placeholder="Tối thiểu 6 ký tự"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600
                }}
              >
                {showPw ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Xác nhận mật khẩu</label>
            <input
              className="input"
              type={showPw ? 'text' : 'password'}
              placeholder="Nhập lại mật khẩu"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn"
            style={{ width: '100%', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? 'Đang khởi tạo tài khoản...' : 'Đăng ký ngay'}
          </button>

          <div style={{ textAlign: 'center', fontSize: 13, color: '#64748b', marginTop: 8 }}>
            Đã có tài khoản?{' '}
            <Link to="/login" style={{ fontWeight: 700 }}>
              Đăng nhập tại đây
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
