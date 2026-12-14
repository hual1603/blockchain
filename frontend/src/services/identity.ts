const API = 'http://localhost:3000/api/identity'

function authHeaders() {
  const token = localStorage.getItem('auth_token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

export interface IdentityData {
  id?: number
  userId?: number
  idNumber: string
  fullName: string
  dob: string // YYYY-MM-DD
  phoneNumber: string
  healthInsuranceNumber?: string
  driverLicenseNumber?: string
  // SSI & ERC-725 & IPFS fields
  walletAddress?: string
  erc725Address?: string
  ipfsCid?: string
  commitmentHash?: string
  secretSalt?: string
  status?: 'PENDING' | 'VERIFIED' | 'REJECTED'
  onChainVerified?: boolean
  user?: {
    id: number
    username: string
    email: string
  }
}

export async function submitIdentity(data: IdentityData) {
  const res = await fetch(API, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Lỗi nộp hồ sơ danh tính')
  return json
}

export async function getMyIdentity(): Promise<IdentityData> {
  const res = await fetch(`${API}/me`, { headers: authHeaders() })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Lỗi tải thông tin danh tính')
  return json
}

export async function listIdentities(): Promise<IdentityData[]> {
  const res = await fetch(`${API}/list`, { headers: authHeaders() })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Lỗi tải danh sách hồ sơ')
  return json
}

export async function verifyIdentity(idNumber: string) {
  const res = await fetch(`${API}/verify/${idNumber}`, {
    method: 'PUT',
    headers: authHeaders()
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Lỗi xác thực hồ sơ')
  return json
}

export async function rejectIdentity(idNumber: string) {
  const res = await fetch(`${API}/reject/${idNumber}`, {
    method: 'PUT',
    headers: authHeaders()
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Lỗi từ chối hồ sơ')
  return json
}

export async function revokeIdentity(idNumber: string) {
  const res = await fetch(`${API}/revoke/${idNumber}`, {
    method: 'PUT',
    headers: authHeaders()
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Lỗi thu hồi xác thực')
  return json
}

/**
 * XÁC MINH ẨN DANH TRÊN BLOCKCHAIN (Privacy-Preserving Verification):
 * Chỉ kiểm tra Commitment Hash, hoàn toàn không gửi thông tin cá nhân
 */
export async function verifyProof(commitmentHash: string) {
  const res = await fetch(`${API}/verify-proof?commitmentHash=${encodeURIComponent(commitmentHash)}`)
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Lỗi xác minh bằng chứng')
  return json
}

/**
 * TỰ SINH BẰNG CHỨNG ẨN DANH (SSI):
 * Dành cho công dân tự tạo mã băm cam kết kèm Salt để chứng minh với bên thứ ba
 */
export async function generateProof(idNumber: string, secretSalt: string) {
  const res = await fetch(`${API}/generate-proof`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idNumber, secretSalt })
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Lỗi sinh bằng chứng')
  return json
}
