import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { currentUser, logout } from '../services/auth'
import { useWallet } from '../contexts/WalletContext'
import { shortenAddress } from '../services/wallet'

type Props = { title?: string; children: React.ReactNode }

function MetaMaskIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M21 4L13.5 9.6L14.9 6.3L21 4Z" fill="#E17726" stroke="#E17726" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M3 4L10.4 9.7L9.1 6.3L3 4Z" fill="#E27625" stroke="#E27625" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M18.3 15.8L16.3 18.9L20.6 20.1L21.8 15.9L18.3 15.8Z" fill="#E27625" stroke="#E27625" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M2.2 15.9L3.4 20.1L7.7 18.9L5.7 15.8L2.2 15.9Z" fill="#E27625" stroke="#E27625" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M7.5 11.2L6.3 13L10.5 13.2L10.4 8.7L7.5 11.2Z" fill="#E27625" stroke="#E27625" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M16.5 11.2L13.5 8.6L13.5 13.2L17.7 13L16.5 11.2Z" fill="#E27625" stroke="#E27625" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M7.7 18.9L10.3 17.6L8.1 15.9L7.7 18.9Z" fill="#E27625" stroke="#E27625" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M13.7 17.6L16.3 18.9L15.9 15.9L13.7 17.6Z" fill="#E27625" stroke="#E27625" strokeWidth="0.6" strokeLinejoin="round" />
    </svg>
  )
}

export function Page({ title, children }: Props) {
  const loc = useLocation()
  const nav = useNavigate()
  const user = currentUser()
  const wallet = useWallet()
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

        {/* Auth / Wallet Actions */}
        <div className="nav-actions">
          {/* MetaMask Wallet Connection */}
          {wallet.address ? (
            <div className="wallet-badge" title={`Địa chỉ ví: ${wallet.address}${wallet.balance ? ` • Số dư: ${wallet.balance} ETH` : ''}`}>
              <MetaMaskIcon />
              <span className={`wallet-dot ${wallet.isCorrectNetwork ? 'ok' : 'warn'}`} />
              <span className="wallet-addr">{shortenAddress(wallet.address)}</span>
              <span className={`wallet-net ${wallet.isCorrectNetwork ? 'ok' : 'warn'}`}>
                {wallet.networkName}
              </span>
              {!wallet.isCorrectNetwork && (
                <button
                  type="button"
                  className="btn btn-sm warn"
                  onClick={wallet.switchNetwork}
                  style={{ padding: '2px 8px', fontSize: 11 }}
                  title="Chuyển sang mạng Hardhat Local (Chain ID 31337)"
                >
                  Đổi Hardhat
                </button>
              )}
              <button
                type="button"
                className="btn ghost btn-sm"
                onClick={wallet.disconnect}
                style={{ padding: '2px 8px', fontSize: 11 }}
                title="Ngắt kết nối ví MetaMask"
              >
                Ngắt ví
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn ghost btn-sm wallet-connect-btn"
              onClick={wallet.connect}
              disabled={wallet.isConnecting}
            >
              <MetaMaskIcon />
              {wallet.isConnecting ? 'Đang kết nối...' : 'Kết nối MetaMask'}
            </button>
          )}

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

      {wallet.error && (
        <div className="alert-box error" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <span>
            {wallet.error}{' '}
            {!wallet.isInstalled && (
              <a
                href="https://metamask.io/download/"
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'underline', fontWeight: 700, color: 'inherit' }}
              >
                Tải MetaMask tại đây →
              </a>
            )}
          </span>
          <button
            type="button"
            className="btn ghost btn-sm"
            onClick={wallet.clearError}
            style={{ padding: '2px 8px', fontSize: 11 }}
          >
            Đóng
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main>{children}</main>

      {/* Footer */}
      <footer style={{ marginTop: 40, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
        © {new Date().getFullYear()} e-Identity Platform • Bảo mật danh tính công dân trên Smart Contract
      </footer>
    </div>
  )
}
