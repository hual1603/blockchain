import React from 'react'
import { verifyProof, generateProof } from '../services/identity'
import { useWallet } from '../contexts/WalletContext'
import { verifyProofWithMetaMask } from '../services/wallet'

export default function PublicVerifyPage() {
  const wallet = useWallet()
  const [tab, setTab] = React.useState<'verify' | 'generate'>('verify')

  // Tab 1: Verify Proof
  const [commitmentHash, setCommitmentHash] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [result, setResult] = React.useState<{
    checked: boolean
    isVerified: boolean
    commitmentHash: string
    source?: string
  } | null>(null)
  const [error, setError] = React.useState('')

  // Tab 2: Generate Proof
  const [idNum, setIdNum] = React.useState('')
  const [salt, setSalt] = React.useState('')
  const [genResult, setGenResult] = React.useState<any>(null)
  const [genLoading, setGenLoading] = React.useState(false)

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!commitmentHash.trim()) {
      setError('Vui lòng nhập Commitment Hash cần xác minh.')
      return
    }

    const hash = commitmentHash.trim()

    try {
      setLoading(true)
      // Nếu đã kết nối MetaMask ở mạng Hardhat, ưu tiên đọc trực tiếp Smart Contract qua MetaMask
      if (wallet.address && wallet.isCorrectNetwork) {
        try {
          const onChain = await verifyProofWithMetaMask(hash)
          setResult({
            checked: true,
            isVerified: onChain.isVerified,
            commitmentHash: hash,
            source: 'Truy vấn trực tiếp Smart Contract qua MetaMask'
          })
          return
        } catch {
          // Fallback sang Backend API nếu contract chưa deploy trên node hiện tại
        }
      }

      const res = await verifyProof(hash)
      setResult({
        checked: true,
        isVerified: res.isVerified,
        commitmentHash: hash,
        source: 'Truy vấn qua Backend RPC / IdentityIssuer'
      })
    } catch (err: any) {
      setError(err.message || 'Lỗi tra cứu từ Blockchain Smart Contract.')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!idNum.trim() || !salt.trim()) return

    try {
      setGenLoading(true)
      const res = await generateProof(idNum.trim(), salt.trim())
      setGenResult(res)
    } catch (err: any) {
      alert(err.message || 'Lỗi sinh bằng chứng')
    } finally {
      setGenLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 840, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Card */}
      <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
        <div className="brand-icon" style={{ margin: '0 auto 16px', width: 48, height: 48 }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
        </div>
        <h2 style={{ fontSize: 26, fontWeight: 800 }}>Xác minh Danh tính Ẩn danh (Privacy-Preserving)</h2>
        <p style={{ color: '#64748b', maxWidth: 620, margin: '8px auto 0', fontSize: 14 }}>
          Xác thực tính hợp pháp của danh tính công dân trên chuẩn <strong>ERC-725</strong> mà <strong>HOÀN TOÀN KHÔNG TIẾT LỘ</strong> số CCCD, họ tên hay thông tin cá nhân nhạy cảm.
        </p>

        {/* Tab switcher */}
        <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: 4, borderRadius: 12, marginTop: 24, gap: 4 }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'verify' ? '' : 'ghost'}`}
            onClick={() => setTab('verify')}
            style={{ borderRadius: 8 }}
          >
            🔍 Xác thực bằng Commitment Hash
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'generate' ? '' : 'ghost'}`}
            onClick={() => setTab('generate')}
            style={{ borderRadius: 8 }}
          >
            ⚡ Tạo mã cam kết ẩn danh
          </button>
        </div>

        {/* TAB 1: Verify via Commitment Hash */}
        {tab === 'verify' && (
          <form onSubmit={handleVerify} style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <input
              className="input"
              placeholder="Dán mã Commitment Hash (0x...) để xác minh bảo mật..."
              value={commitmentHash}
              onChange={e => setCommitmentHash(e.target.value)}
              style={{ flex: 1, minWidth: 320 }}
              required
            />

            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Đang truy vấn On-Chain...' : 'Xác minh ẩn danh'}
            </button>
          </form>
        )}

        {/* TAB 2: Generate Proof from CCCD + Salt */}
        {tab === 'generate' && (
          <form onSubmit={handleGenerate} style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 500, margin: '28px auto 0' }}>
            <input
              className="input"
              placeholder="Nhập số CCCD của bạn"
              value={idNum}
              onChange={e => setIdNum(e.target.value)}
              required
            />
            <input
              className="input"
              placeholder="Nhập Secret Salt bí mật của bạn"
              value={salt}
              onChange={e => setSalt(e.target.value)}
              required
            />
            <button type="submit" className="btn" disabled={genLoading}>
              {genLoading ? 'Đang băm cam kết...' : 'Tạo Commitment Hash'}
            </button>
          </form>
        )}

        {error && (
          <div className="alert-box error" style={{ maxWidth: 600, margin: '18px auto 0' }}>
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Generated Proof Box */}
      {genResult && tab === 'generate' && (
        <div className="card" style={{ background: '#f8fafc', borderLeft: '4px solid #4f46e5' }}>
          <h4 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>
            ✔ Mã băm cam kết bảo vệ quyền riêng tư đã được tạo:
          </h4>
          <div style={{ marginTop: 8, fontSize: 13, color: '#64748b' }}>
            CCCD đã ẩn danh: <strong>{genResult.idNumberRedacted}</strong>
          </div>
          <div style={{ marginTop: 8, background: '#ffffff', padding: 12, borderRadius: 8, border: '1px solid #cbd5e1', fontFamily: 'monospace', fontSize: 13, wordBreak: 'break-all' }}>
            {genResult.commitmentHash}
          </div>
          <div style={{ marginTop: 10, fontSize: 13, color: genResult.isVerified ? '#059669' : '#d97706', fontWeight: 600 }}>
            {genResult.isVerified ? '✔ Hồ sơ gắn với mã cam kết này ĐÃ ĐƯỢC XÁC THỰC trên Blockchain.' : '⏳ Mã cam kết này chưa được phê duyệt hoặc chưa nộp.'}
          </div>
        </div>
      )}

      {/* Verification Result Box */}
      {result && tab === 'verify' && (
        <div
          className="card"
          style={{
            background: result.isVerified
              ? 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)'
              : 'linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%)',
            border: result.isVerified ? '1px solid #6ee7b7' : '1px solid #fca5a5',
            padding: 28
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: result.isVerified ? '#10b981' : '#ef4444',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              {result.isVerified ? (
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              ) : (
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              )}
            </div>

            <div>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: result.isVerified ? '#047857' : '#b91c1c' }}>
                KẾT QUẢ XÁC MINH CHUẨN ERC-725Y (PRIVACY-PRESERVING)
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: result.isVerified ? '#065f46' : '#991b1b', marginTop: 2 }}>
                {result.isVerified ? 'CHỨNG THỰC DANH TÍNH HỢP LỆ TRÊN BLOCKCHAIN' : 'BẰNG CHỨNG KHÔNG HỢP LỆ HOẶC CHƯA DUYỆT'}
              </h3>
              <p style={{ fontSize: 14, color: result.isVerified ? '#065f46' : '#7f1d1d', marginTop: 4 }}>
                {result.isVerified
                  ? 'Cam kết ẩn danh này đã được Cơ quan thẩm quyền xác thực và ghi nhận trên Smart Contract. Danh tính của công dân được bảo toàn bí mật 100%.'
                  : 'Không tìm thấy bản ghi chứng thực hợp lệ cho mã cam kết này trên sổ cái Blockchain.'}
              </p>
              {result.source && (
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>
                  Nguồn xác minh: <strong>{result.source}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
