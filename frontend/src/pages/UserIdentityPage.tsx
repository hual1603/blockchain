import React from 'react'
import { getMyIdentity, submitIdentity, IdentityData } from '../services/identity'
import { currentUser } from '../services/auth'
import { useWallet } from '../contexts/WalletContext'
import { formatMetaMaskError } from '../services/wallet'

export default function UserIdentityPage() {
  const user = currentUser()
  const wallet = useWallet()
  const [identity, setIdentity] = React.useState<IdentityData | null>(null)
  const [form, setForm] = React.useState({
    idNumber: '',
    fullName: '',
    dob: '',
    phoneNumber: '',
    healthInsuranceNumber: '',
    driverLicenseNumber: ''
  })
  const [loading, setLoading] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [walletSig, setWalletSig] = React.useState<string | null>(null)
  const [signingWallet, setSigningWallet] = React.useState(false)
  const [msg, setMsg] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const loadProfile = async () => {
    try {
      setLoading(true)
      const data = await getMyIdentity()
      setIdentity(data)
      setForm({
        idNumber: data.idNumber || '',
        fullName: data.fullName || '',
        dob: data.dob ? data.dob.substring(0, 10) : '',
        phoneNumber: data.phoneNumber || '',
        healthInsuranceNumber: data.healthInsuranceNumber || '',
        driverLicenseNumber: data.driverLicenseNumber || ''
      })
    } catch {
      // Chưa nộp hồ sơ
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadProfile()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg(null)

    if (!form.idNumber || !form.fullName || !form.dob || !form.phoneNumber) {
      setMsg({ type: 'error', text: 'Vui lòng điền đầy đủ: Số CCCD, Họ tên, Ngày sinh và Số điện thoại.' })
      return
    }

    try {
      setLoading(true)
      await submitIdentity({
        idNumber: form.idNumber.trim(),
        fullName: form.fullName.trim(),
        dob: form.dob,
        phoneNumber: form.phoneNumber.trim(),
        healthInsuranceNumber: form.healthInsuranceNumber.trim() || undefined,
        driverLicenseNumber: form.driverLicenseNumber.trim() || undefined,
        walletAddress: wallet.address || undefined
      })
      setMsg({ type: 'success', text: '✔ Nộp hồ sơ thành công! Dữ liệu đã được mã hóa an toàn lên IPFS và sẵn sàng xác thực chuẩn ERC-725.' })
      await loadProfile()
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Lỗi khi nộp hồ sơ.' })
    } finally {
      setLoading(false)
    }
  }

  const handleSignOwnership = async () => {
    setMsg(null)
    try {
      setSigningWallet(true)
      const addr = wallet.address || (await wallet.connect())
      if (!addr) return
      const payload = `e-Identity SSI Ownership Proof\nUser: ${user?.username || 'citizen'}\nWallet: ${addr}\nTimestamp: ${new Date().toISOString()}`
      const signature = await wallet.signMessage(payload)
      setWalletSig(signature)
      setMsg({ type: 'success', text: '✔ Đã ký xác nhận quyền sở hữu ví MetaMask thành công!' })
    } catch (err: any) {
      setMsg({ type: 'error', text: formatMetaMaskError(err) })
    } finally {
      setSigningWallet(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isVerified = identity?.status === 'VERIFIED'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Status Overview Card */}
      <div className="card" style={{
        background: isVerified 
          ? 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)' 
          : 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        border: isVerified ? '1px solid #a7f3d0' : '1px solid #e2e8f0'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px' }}>
              TỰ CHỦ ĐỊNH DANH (SELF-SOVEREIGN IDENTITY - SSI)
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 4, color: '#0f172a' }}>
              Hồ sơ Định danh Điện tử của: {user?.username}
            </h2>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {identity ? (
              <>
                <span className={`status-tag ${identity.status?.toLowerCase()}`}>
                  <span className="status-dot"></span>
                  Trạng thái: {identity.status}
                </span>

                <span className={`status-tag ${identity.onChainVerified ? 'verified' : 'pending'}`}>
                  <span className="status-dot"></span>
                  ERC-725: {identity.onChainVerified ? 'ĐÃ XÁC THỰC ON-CHAIN' : 'CHỜ THẨM ĐỊNH'}
                </span>
              </>
            ) : (
              <span className="status-tag pending">
                <span className="status-dot"></span>
                Chưa khởi tạo danh tính
              </span>
            )}
          </div>
        </div>
      </div>

      {/* MetaMask Wallet SSI Connection Card */}
      <div className="card" style={{ borderLeft: '4px solid #f97316', background: '#fffaf5' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#c2410c' }}>
              VÍ METAMASK & QUYỀN SỞ HỮU SSI
            </div>
            {wallet.address ? (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'monospace', color: '#0f172a', wordBreak: 'break-all' }}>
                  {wallet.address}
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                  Mạng: <strong>{wallet.networkName}</strong> • Số dư: <strong>{wallet.balance ?? '0.0000'} ETH</strong>
                  {identity?.walletAddress && (
                    <> • Ví đã liên kết hồ sơ: <strong style={{ fontFamily: 'monospace' }}>{identity.walletAddress.slice(0, 8)}...{identity.walletAddress.slice(-6)}</strong></>
                  )}
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                Kết nối ví MetaMask để liên kết địa chỉ ví với hợp đồng ERC-725Y của bạn và ký xác nhận chính chủ.
                {identity?.walletAddress && (
                  <> (Ví đã lưu trong hồ sơ: <span style={{ fontFamily: 'monospace' }}>{identity.walletAddress}</span>)</>
                )}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!wallet.address ? (
              <button type="button" className="btn btn-sm" onClick={wallet.connect} disabled={wallet.isConnecting}>
                {wallet.isConnecting ? 'Đang kết nối...' : 'Kết nối MetaMask'}
              </button>
            ) : (
              <>
                {!wallet.isCorrectNetwork && (
                  <button type="button" className="btn btn-sm warn" onClick={wallet.switchNetwork}>
                    Chuyển mạng Hardhat
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm ghost"
                  onClick={handleSignOwnership}
                  disabled={signingWallet}
                >
                  {signingWallet ? 'Đang chờ ký...' : 'Ký xác nhận ví'}
                </button>
              </>
            )}
          </div>
        </div>

        {walletSig && (
          <div style={{ marginTop: 12, padding: 10, borderRadius: 8, background: '#ffffff', border: '1px solid #fed7aa', fontSize: 12, fontFamily: 'monospace', wordBreak: 'break-all', color: '#334155' }}>
            <strong>Chữ ký xác nhận sở hữu ví:</strong> {walletSig}
          </div>
        )}
      </div>

      {/* SSI & ERC-725 & IPFS Decentralized Info */}
      {identity && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
          {/* Card 1: ERC-725 Smart Contract Address */}
          <div className="card" style={{ borderLeft: '4px solid #4f46e5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4338ca' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>HỢP ĐỒNG ĐỊNH DANH ERC-725Y</div>
                <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'monospace', color: '#1e293b' }}>
                  {identity.erc725Address ? `${identity.erc725Address.slice(0, 10)}...${identity.erc725Address.slice(-8)}` : 'Chờ khởi tạo'}
                </div>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#64748b' }}>
              Bạn là chủ sở hữu (Owner) của hợp đồng này. Toàn quyền quyết định ai được xem dữ liệu.
            </p>
          </div>

          {/* Card 2: IPFS Encrypted Storage */}
          <div className="card" style={{ borderLeft: '4px solid #06b6d4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#cffafe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0891b2' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>LƯU TRỮ MÃ HÓA IPFS (CID)</div>
                <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'monospace', color: '#1e293b' }}>
                  {identity.ipfsCid ? `${identity.ipfsCid.slice(0, 14)}...` : 'Chưa lưu'}
                </div>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#64748b' }}>
              Dữ liệu cá nhân được mã hóa AES-256 trước khi đẩy lên IPFS. Không ai có thể đọc trộm.
            </p>
          </div>

          {/* Card 3: Privacy-Preserving Proof */}
          <div className="card" style={{ borderLeft: '4px solid #10b981', gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#047857' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#047857' }}>BẰNG CHỨNG XÁC MINH ẨN DANH (COMMITMENT HASH)</div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>
                    Gửi mã băm này cho Ngân hàng/Bên thứ ba để xác minh bạn là công dân hợp lệ mà KHÔNG CẦN TIẾT LỘ số CCCD
                  </div>
                </div>
              </div>

              {identity.commitmentHash && (
                <button
                  type="button"
                  className="btn btn-sm success"
                  onClick={() => copyToClipboard(identity.commitmentHash || '')}
                >
                  {copied ? '✔ Đã sao chép!' : 'Sao chép Commitment Hash'}
                </button>
              )}
            </div>

            <div style={{ background: '#f8fafc', padding: 10, borderRadius: 8, border: '1px solid #e2e8f0', fontFamily: 'monospace', fontSize: 13, wordBreak: 'break-all' }}>
              {identity.commitmentHash || 'Chưa sinh mã băm cam kết'}
            </div>
          </div>
        </div>
      )}

      {msg && (
        <div className={`alert-box ${msg.type}`}>
          <span>{msg.text}</span>
        </div>
      )}

      {/* Identity Form */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)' }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Kê khai thông tin danh tính cá nhân
          </h3>
          <p className="card-desc">
            Dữ liệu sẽ được tự động mã hóa AES-256, đẩy lên mạng IPFS và tạo mã cam kết bảo vệ quyền riêng tư trên Blockchain.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Số CCCD / Mã định danh (*)</label>
              <input
                className="input"
                placeholder="Ví dụ: 001202012345"
                value={form.idNumber}
                onChange={e => setForm({ ...form, idNumber: e.target.value })}
                disabled={isVerified}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Họ và tên (*)</label>
              <input
                className="input"
                placeholder="NGUYỄN VĂN A"
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })}
                disabled={isVerified}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Ngày sinh (*)</label>
              <input
                className="input"
                type="date"
                value={form.dob}
                onChange={e => setForm({ ...form, dob: e.target.value })}
                disabled={isVerified}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Số điện thoại (*)</label>
              <input
                className="input"
                placeholder="0912345678"
                value={form.phoneNumber}
                onChange={e => setForm({ ...form, phoneNumber: e.target.value })}
                disabled={isVerified}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Số thẻ Bảo hiểm y tế (nếu có)</label>
              <input
                className="input"
                placeholder="Mã thẻ BHYT"
                value={form.healthInsuranceNumber}
                onChange={e => setForm({ ...form, healthInsuranceNumber: e.target.value })}
                disabled={isVerified}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Số Giấy phép lái xe (nếu có)</label>
              <input
                className="input"
                placeholder="Số GPLX"
                value={form.driverLicenseNumber}
                onChange={e => setForm({ ...form, driverLicenseNumber: e.target.value })}
                disabled={isVerified}
              />
            </div>
          </div>

          <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            {isVerified ? (
              <div style={{ color: '#059669', fontWeight: 600, fontSize: 14 }}>
                ✔ Danh tính đã được thẩm định & ký xác thực chuẩn ERC-725 trên Blockchain.
              </div>
            ) : (
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Đang mã hóa & lưu trữ...' : (identity ? 'Cập nhật lại hồ sơ' : 'Mã hóa IPFS & Nộp hồ sơ SSI')}
              </button>
            )}

            {identity && (
              <span style={{ fontSize: 13, color: '#94a3b8' }}>
                Hồ sơ định danh số #{identity.userId}
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
