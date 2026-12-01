import React from 'react'
import { Link } from 'react-router-dom'
import { currentUser } from '../services/auth'
import { verifyProof } from '../services/identity'

export default function DashboardPage() {
  const user = currentUser()
  const [hashInput, setHashInput] = React.useState('')
  const [result, setResult] = React.useState<{ isVerified: boolean; checked: boolean } | null>(null)
  const [loading, setLoading] = React.useState(false)

  const handleQuickCheck = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!hashInput.trim()) return
    try {
      setLoading(true)
      const res = await verifyProof(hashInput.trim())
      setResult({ isVerified: res.isVerified, checked: true })
    } catch {
      setResult({ isVerified: false, checked: true })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Modern Hero Banner */}
      <section className="hero-banner">

        <h1 className="hero-title">
          Tự Chủ Danh Tính Số (SSI)<br />Xác Minh Không Tiết Lộ Dữ Liệu
        </h1>
        <p className="hero-desc">
          Công dân toàn quyền kiểm soát dữ liệu cá nhân của mình. Thông tin được mã hóa an toàn trên IPFS và xác thực tính chính chủ qua Hợp đồng thông minh ERC-725 mà không để lộ số CCCD ra công chúng.
        </p>

        <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
          {!user ? (
            <>
              <Link to="/register" className="btn success">
                Đăng ký tài khoản công dân
              </Link>
              <Link to="/login" className="btn ghost" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
                Đăng nhập hệ thống
              </Link>
            </>
          ) : user.role === 'admin' ? (
            <Link to="/admin" className="btn success">
              Vào cổng xét duyệt ERC-725
            </Link>
          ) : (
            <Link to="/profile" className="btn success">
              Quản lý hồ sơ định danh SSI
            </Link>
          )}

          <Link to="/verify" className="btn ghost" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
            Xác minh ẩn danh On-Chain
          </Link>
        </div>
      </section>

      {/* Feature Navigation Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {/* Card 1: ERC-725 Self-Sovereign Identity */}
        <div className="card" style={{ borderTop: '4px solid #4f46e5' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4338ca', marginBottom: 14 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Chuẩn ERC-725 (SSI)</h3>
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 18 }}>
            Mỗi công dân sở hữu một Smart Contract định danh riêng biệt. Người dùng là Owner tối cao, tự cấp quyền và tự quản lý Claim của mình.
          </p>
          <Link to="/profile" className="btn ghost btn-sm">
            Xem hợp đồng của bạn →
          </Link>
        </div>

        {/* Card 2: IPFS Encrypted Storage */}
        <div className="card" style={{ borderTop: '4px solid #06b6d4' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: '#cffafe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0891b2', marginBottom: 14 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Mã Hóa & Lưu Trữ IPFS</h3>
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 18 }}>
            Dữ liệu định danh được mã hóa AES-256 trước khi đẩy lên mạng lưu trữ phi tập trung IPFS. Chỉ người nắm giữ khóa mới có thể giải mã.
          </p>
          <Link to="/profile" className="btn ghost btn-sm">
            Kiểm tra IPFS CID →
          </Link>
        </div>

        {/* Card 3: Privacy-Preserving Proof */}
        <div className="card" style={{ borderTop: '4px solid #10b981' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#047857', marginBottom: 14 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Bảo Vệ Quyền Riêng Tư</h3>
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 18 }}>
            Xác minh với ngân hàng hoặc đối tác bằng Commitment Hash. Người xác minh biết chắc bạn là công dân hợp lệ mà không nhìn thấy số CCCD thật.
          </p>
          <Link to="/verify" className="btn ghost btn-sm">
            Tra cứu ẩn danh →
          </Link>
        </div>
      </div>

      {/* Quick Privacy-Preserving Blockchain Lookup Section */}
      <div className="card" style={{ background: '#f8fafc' }}>
        <div className="card-header">
          <h3 className="card-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--primary)' }}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            Tra cứu nhanh Bằng chứng Ẩn danh (Commitment Hash)
          </h3>
          <p className="card-desc">Kiểm tra tức thì trạng thái xác minh từ Smart Contract IdentityIssuer mà không làm lộ thông tin cá nhân</p>
        </div>

        <form onSubmit={handleQuickCheck} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input
            className="input"
            placeholder="Dán mã Commitment Hash (0x...) để xác minh bảo mật..."
            value={hashInput}
            onChange={e => setHashInput(e.target.value)}
            style={{ flex: 1, minWidth: 320 }}
            required
          />

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Đang truy vấn On-Chain...' : 'Kiểm tra On-Chain'}
          </button>
        </form>

        {result?.checked && (
          <div
            style={{
              marginTop: 16,
              padding: '12px 16px',
              borderRadius: 8,
              background: result.isVerified ? '#ecfdf5' : '#fef2f2',
              color: result.isVerified ? '#065f46' : '#991b1b',
              border: result.isVerified ? '1px solid #a7f3d0' : '1px solid #fecaca',
              fontWeight: 600,
              fontSize: 14
            }}
          >
            {result.isVerified
              ? `✔ BẰNG CHỨNG HỢP LỆ: Mã cam kết ẩn danh đã được chứng thực trên Smart Contract Blockchain!`
              : `❌ BẰNG CHỨNG KHÔNG HỢP LỆ: Chưa tìm thấy bản ghi chứng thực hoặc đã bị thu hồi.`}
          </div>
        )}
      </div>
    </div>
  )
}
