import { BrowserProvider, Contract, formatEther } from 'ethers'

export const HARDHAT_CHAIN_ID = 31337
export const HARDHAT_CHAIN_HEX = '0x7a69'
export const HARDHAT_RPC_URL = 'http://127.0.0.1:8545'
export const ISSUER_CONTRACT_ADDRESS =
  import.meta.env.VITE_ISSUER_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3'

const ISSUER_ABI = [
  'function verifyProof(bytes32 _commitmentHash) external view returns (bool)',
  'function authority() external view returns (address)'
]

const DISCONNECTED_KEY = 'wallet_disconnected'

export function hasMetaMask(): boolean {
  return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined'
}

export function getBrowserProvider(): BrowserProvider {
  if (!hasMetaMask()) {
    throw new Error('Không tìm thấy MetaMask. Vui lòng cài đặt tiện ích MetaMask trên trình duyệt.')
  }
  return new BrowserProvider(window.ethereum)
}

export function shortenAddress(address: string): string {
  if (!address || address.length < 10) return address
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function getNetworkLabel(chainId: number | null): string {
  if (chainId === null) return 'Chưa rõ mạng'
  switch (chainId) {
    case HARDHAT_CHAIN_ID:
      return 'Hardhat Local'
    case 1:
      return 'Ethereum Mainnet'
    case 11155111:
      return 'Sepolia Testnet'
    case 137:
      return 'Polygon'
    default:
      return `Chain #${chainId}`
  }
}

export function markWalletDisconnected(disconnected: boolean) {
  try {
    if (disconnected) {
      localStorage.setItem(DISCONNECTED_KEY, '1')
    } else {
      localStorage.removeItem(DISCONNECTED_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

export function isWalletMarkedDisconnected(): boolean {
  try {
    return localStorage.getItem(DISCONNECTED_KEY) === '1'
  } catch {
    return false
  }
}

export async function fetchWalletSnapshot(address: string): Promise<{
  address: string
  balance: string
  chainId: number
}> {
  const provider = getBrowserProvider()
  const [rawBalance, network] = await Promise.all([
    provider.getBalance(address),
    provider.getNetwork()
  ])
  const formatted = Number(formatEther(rawBalance)).toFixed(4)
  return {
    address,
    balance: formatted,
    chainId: Number(network.chainId)
  }
}

export async function switchToHardhatNetwork(): Promise<void> {
  if (!hasMetaMask()) {
    throw new Error('Không tìm thấy MetaMask trên trình duyệt.')
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: HARDHAT_CHAIN_HEX }]
    })
  } catch (err: any) {
    // 4902 = Chain chưa được thêm vào MetaMask
    if (err?.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: HARDHAT_CHAIN_HEX,
            chainName: 'Hardhat Localhost (8545)',
            nativeCurrency: {
              name: 'Ether',
              symbol: 'ETH',
              decimals: 18
            },
            rpcUrls: [HARDHAT_RPC_URL]
          }
        ]
      })
      return
    }
    if (err?.code === 4001) {
      throw new Error('Bạn đã từ chối chuyển sang mạng Hardhat Local.')
    }
    throw new Error(err?.message || 'Không thể chuyển sang mạng Hardhat Local.')
  }
}

export async function verifyProofWithMetaMask(commitmentHash: string): Promise<{
  isVerified: boolean
  authority?: string
}> {
  const provider = getBrowserProvider()
  const network = await provider.getNetwork()
  if (Number(network.chainId) !== HARDHAT_CHAIN_ID) {
    throw new Error('Vui lòng chuyển MetaMask sang mạng Hardhat Local (Chain ID 31337) để đọc Smart Contract.')
  }

  const contract = new Contract(ISSUER_CONTRACT_ADDRESS, ISSUER_ABI, provider)
  const [isVerified, authority] = await Promise.all([
    contract.verifyProof(commitmentHash) as Promise<boolean>,
    contract.authority().catch(() => undefined) as Promise<string | undefined>
  ])
  return { isVerified, authority }
}

export function formatMetaMaskError(err: any): string {
  if (!err) return 'Đã xảy ra lỗi khi kết nối MetaMask.'
  if (err.code === 4001 || err.code === 'ACTION_REJECTED') {
    return 'Bạn đã từ chối yêu cầu trong ví MetaMask.'
  }
  if (err.code === -32002) {
    return 'Yêu cầu kết nối đang chờ xác nhận trong MetaMask. Vui lòng mở tiện ích MetaMask.'
  }
  return err.message || 'Không thể kết nối với MetaMask.'
}
