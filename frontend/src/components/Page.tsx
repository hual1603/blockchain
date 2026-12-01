import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { currentUser, logout } from '../services/auth'

type Props = { title?: string; children: React.ReactNode }

export function Page({ title, children }: Props) {
  const loc = useLocation()
  const nav = useNavigate()
  const user = currentUser()
  const isActive = (p: string) => (loc.pathname === p ? 'active' : '')
  const onLogout = () => {
    logout()
    nav('/login')
  }

  return (
    <div className="container">
      {/* Top Navigation */}
      <header className="site">
        {/* Brand */}
        <Link to="/" className="brand">
          <div className="brand-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <div>
            <h1>e-Identity</h1>
            <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.2px' }}>
              BLOCKCHAIN VERIFICATION
            </div>
          </div>
        </Link>

        {/* Navigation links */}
        <div className="nav-links">
          <Link className={isActive('/')} to="/">Trang chủ</Link>
          <Link className={isActive('/verify')} to="/verify">Tra cứu On-Chain</Link>

          {/* User Links */}
          {user && user.role !== 'admin' && (
            <Link className={isActive('/profile')} to="/profile">Hồ sơ của tôi</Link>
          )}

          {/* Admin Links */}
          {user?.role === 'admin' && (
            <Link className={isActive('/admin')} to="/admin">Xét duyệt danh tính</Link>
          )}
        </div>

        {/* Auth / Profile Actions */}
        <div className="nav-actions">
          {!user ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className="btn ghost btn-sm">Đăng nhập</Link>
              <Link to="/register" className="btn btn-sm">Đăng ký</Link>
            </div>
          ) : (
            <div className="user-badge">
              <span>{user.username}</span>
              <span className={`role-pill ${user.role === 'admin' ? 'admin' : 'user'}`}>
                {user.role === 'admin' ? 'Cán bộ xác thực' : 'Công dân'}
              </span>
              <button
                className="btn ghost btn-sm"
                onClick={onLogout}
                style={{ padding: '3px 8px', fontSize: 12, marginLeft: 4 }}
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main>{children}</main>

      {/* Footer */}
      <footer style={{ marginTop: 40, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
        © {new Date().getFullYear()} e-Identity Platform • Bảo mật danh tính công dân trên Smart Contract
      </footer>
    </div>
  )
}
