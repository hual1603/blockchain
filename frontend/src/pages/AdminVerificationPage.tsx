import React from 'react'
import { listIdentities, verifyIdentity, rejectIdentity, revokeIdentity, IdentityData } from '../services/identity'
import { useWallet } from '../contexts/WalletContext'

export default function AdminVerificationPage() {
  const wallet = useWallet()
  const [list, setList] = React.useState<IdentityData[]>([])
  const [loading, setLoading] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('ALL')
  const [actionMsg, setActionMsg] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const loadList = async () => {
    try {
      setLoading(true)
      const data = await listIdentities()
      setList(data)
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Lỗi tải danh sách hồ sơ.' })
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadList()
  }, [])

  const handleVerify = async (idNumber: string, fullName: string) => {
    if (!confirm(`XÁC THỰC chuẩn ERC-725 & ghi nhận Commitment Hash của công dân "${fullName}" (CCCD: ${idNumber}) lên Blockchain?`)) return
    try {
      setActionMsg(null)
      const res = await verifyIdentity(idNumber)
      setActionMsg({
        type: 'success',
        text: `✔ Đã chứng thực thành công công dân ${fullName} lên Blockchain (ERC-725 Claim)! Tx: ${res.blockchain?.txHash?.slice(0, 16)}...`
      })
      await loadList()
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Lỗi khi duyệt hồ sơ.' })
    }
  }

  const handleReject = async (idNumber: string, fullName: string) => {
    if (!confirm(`Từ chối hồ sơ của "${fullName}" (CCCD: ${idNumber})?`)) return
    try {
      setActionMsg(null)
      await rejectIdentity(idNumber)
      setActionMsg({ type: 'success', text: `Đã từ chối hồ sơ của ${fullName}.` })
      await loadList()
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Lỗi khi từ chối hồ sơ.' })
    }
  }

  const handleRevoke = async (idNumber: string, fullName: string) => {
    if (!confirm(`CẢNH BÁO: Thu hồi chứng thực ERC-725 trên Blockchain cho "${fullName}" (CCCD: ${idNumber})?`)) return
    try {
      setActionMsg(null)
      await revokeIdentity(idNumber)
      setActionMsg({ type: 'success', text: `Đã thu hồi chứng thực Blockchain của ${fullName}.` })
      await loadList()
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Lỗi khi thu hồi xác thực.' })
    }
  }

  const filteredList = list.filter(item => {
    const matchSearch =
      item.idNumber.toLowerCase().includes(search.toLowerCase()) ||
      item.fullName.toLowerCase().includes(search.toLowerCase()) ||
      item.phoneNumber.includes(search) ||
      (item.erc725Address && item.erc725Address.toLowerCase().includes(search.toLowerCase())) ||
      (item.commitmentHash && item.commitmentHash.toLowerCase().includes(search.toLowerCase()))
    const matchStatus = statusFilter === 'ALL' || item.status === statusFilter
    return matchSearch && matchStatus
  })

  // Metrics
  const total = list.length
  const pending = list.filter(i => i.status === 'PENDING').length
  const verified = list.filter(i => i.status === 'VERIFIED').length
  const rejected = list.filter(i => i.status === 'REJECTED').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Tổng hồ sơ công dân</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{total}</div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontSize: 13, color: '#d97706', fontWeight: 600 }}>Chờ thẩm định</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: '#b45309' }}>{pending}</div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: 13, color: '#059669', fontWeight: 600 }}>Đã chứng thực ERC-725</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: '#047857' }}>{verified}</div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #ef4444' }}>
          <div style={{ fontSize: 13, color: '#dc2626', fontWeight: 600 }}>Bị từ chối</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4, color: '#b91c1c' }}>{rejected}</div>
        </div>
      </div>

      {actionMsg && (
        <div className={`alert-box ${actionMsg.type}`}>
          <span>{actionMsg.text}</span>
        </div>
      )}

      {/* MetaMask Authority Status */}
      <div className="card" style={{ padding: '14px 20px', borderLeft: '4px solid #f97316', background: '#fffaf5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ fontSize: 13 }}>
          <strong style={{ color: '#c2410c' }}>Ví MetaMask Cơ quan thẩm định:</strong>{' '}
          {wallet.address ? (
            <span style={{ fontFamily: 'monospace', color: '#0f172a' }}>
              {wallet.address} ({wallet.networkName} • {wallet.balance ?? '0.0000'} ETH)
            </span>
          ) : (
            <span style={{ color: '#64748b' }}>Chưa kết nối ví (vẫn có thể ký qua ví Backend Authority mặc định)</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {!wallet.address ? (
            <button type="button" className="btn btn-sm" onClick={wallet.connect} disabled={wallet.isConnecting}>
              {wallet.isConnecting ? 'Đang kết nối...' : 'Kết nối MetaMask'}
            </button>
          ) : !wallet.isCorrectNetwork ? (
            <button type="button" className="btn btn-sm warn" onClick={wallet.switchNetwork}>
              Chuyển mạng Hardhat
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Table Card */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
          <div>
            <h3 className="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--primary)' }}>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <polyline points="16 11 18 13 22 9"/>
              </svg>
              Cổng Thẩm định Danh tính Chuẩn ERC-725 & IPFS
            </h3>
            <p className="card-desc">
              Ký duyệt chứng thực mã băm cam kết (Commitment Hash) lên Blockchain mà không làm lộ dữ liệu cá nhân
            </p>
          </div>

          <button className="btn ghost btn-sm" onClick={loadList} disabled={loading}>
            {loading ? 'Đang tải...' : 'Làm mới'}
          </button>
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
          <input
            className="input"
            placeholder="Tìm theo CCCD, Họ tên, SĐT, ERC-725 Address, Commitment Hash..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 280 }}
          />

          <select
            className="input"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ width: 170 }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">Chờ thẩm định</option>
            <option value="VERIFIED">Đã xác thực</option>
            <option value="REJECTED">Bị từ chối</option>
          </select>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Công dân & CCCD</th>
                <th>Thông tin cá nhân</th>
                <th>Chuẩn ERC-725 (SSI)</th>
                <th>Mã hóa IPFS</th>
                <th>Cam kết ẩn danh</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                    Không có hồ sơ nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredList.map(item => (
                  <tr key={item.idNumber}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.fullName}</div>
                      <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#64748b' }}>
                        CCCD: {item.idNumber}
                      </div>
                    </td>
                    <td style={{ fontSize: 13 }}>
                      <div>Ngày sinh: {item.dob}</div>
                      <div>SĐT: {item.phoneNumber}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#4f46e5', fontWeight: 600 }}>
                        {item.erc725Address ? `${item.erc725Address.slice(0, 8)}...${item.erc725Address.slice(-6)}` : 'Chưa tạo'}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>
                        {item.walletAddress ? `Ví: ${item.walletAddress.slice(0, 6)}...${item.walletAddress.slice(-4)}` : 'ERC-725Y Contract'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#0891b2' }}>
                        {item.ipfsCid ? `${item.ipfsCid.slice(0, 10)}...` : 'Chưa có'}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>AES-256 Encrypted</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#059669', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.commitmentHash}>
                        {item.commitmentHash ? item.commitmentHash.slice(0, 14) + '...' : '—'}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>Privacy Hash</div>
                    </td>
                    <td>
                      <span className={`status-tag ${item.status?.toLowerCase()}`}>
                        <span className="status-dot"></span>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6, justifyContent: 'flex-end' }}>
                        {item.status !== 'VERIFIED' ? (
                          <>
                            <button
                              className="btn btn-sm success"
                              onClick={() => handleVerify(item.idNumber, item.fullName)}
                              title="Ký chứng thực lên Smart Contract chuẩn ERC-725"
                            >
                              Duyệt ERC-725
                            </button>
                            <button
                              className="btn btn-sm danger"
                              onClick={() => handleReject(item.idNumber, item.fullName)}
                              title="Từ chối hồ sơ"
                            >
                              Từ chối
                            </button>
                          </>
                        ) : (
                          <button
                            className="btn btn-sm warn"
                            onClick={() => handleRevoke(item.idNumber, item.fullName)}
                            title="Hủy chứng thực trên Blockchain"
                          >
                            Thu hồi Chain
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
