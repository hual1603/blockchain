import React from 'react'
import { login, currentUser } from '../services/auth'
import { useLocation, useNavigate, Link } from 'react-router-dom'

export default function LoginPage() {
  const [username, setUsername] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [showPw, setShowPw] = React.useState(false)
  const [msg, setMsg] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const nav = useNavigate()
  const loc = useLocation() as any

  React.useEffect(() => {
    if (currentUser()) nav(loc.state?.redirect || '/', { replace: true })
  }, [])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg('')
    if (!username.trim() || !password) {
      setMsg('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.')
      return
    }
    try {
      setLoading(true)
      await login(username.trim(), password)
      nav(loc.state?.redirect || '/')
    } catch (e: any) {
      setMsg(e.message || 'Đăng nhập không thành công.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div className="brand-icon" style={{ width: 36, height: 36 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <div>
            <h2 className="auth-title">Đăng nhập</h2>
            <div className="auth-subtitle" style={{ margin: 0 }}>Cổng xác thực danh tính điện tử</div>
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

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Tên đăng nhập / Số CCCD</label>
            <input
              className="input"
              placeholder="Nhập username hoặc CCCD"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={showPw ? 'text' : 'password'}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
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

          <button
            type="submit"
            className="btn"
            style={{ width: '100%', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? 'Đang xác thực...' : 'Đăng nhập ngay'}
          </button>

          <div style={{ textAlign: 'center', fontSize: 13, color: '#64748b', marginTop: 12 }}>
            Chưa có tài khoản?{' '}
            <Link to="/register" style={{ fontWeight: 700 }}>
              Đăng ký công dân mới
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
