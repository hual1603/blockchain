import React from 'react'
import {
  HARDHAT_CHAIN_ID,
  fetchWalletSnapshot,
  formatMetaMaskError,
  getBrowserProvider,
  getNetworkLabel,
  hasMetaMask,
  isWalletMarkedDisconnected,
  markWalletDisconnected,
  switchToHardhatNetwork
} from '../services/wallet'

type WalletContextValue = {
  address: string | null
  balance: string | null
  chainId: number | null
  networkName: string
  isCorrectNetwork: boolean
  isInstalled: boolean
  isConnecting: boolean
  error: string | null
  clearError: () => void
  connect: () => Promise<string | null>
  disconnect: () => void
  switchNetwork: () => Promise<void>
  signMessage: (message: string) => Promise<string>
}

const WalletContext = React.createContext<WalletContextValue | undefined>(undefined)

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [isInstalled, setIsInstalled] = React.useState<boolean>(() => hasMetaMask())
  const [address, setAddress] = React.useState<string | null>(null)
  const [balance, setBalance] = React.useState<string | null>(null)
  const [chainId, setChainId] = React.useState<number | null>(null)
  const [isConnecting, setIsConnecting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const syncAccount = React.useCallback(async (account: string | null) => {
    if (!account) {
      setAddress(null)
      setBalance(null)
      setChainId(null)
      return
    }

    try {
      const snapshot = await fetchWalletSnapshot(account)
      setAddress(snapshot.address)
      setBalance(snapshot.balance)
      setChainId(snapshot.chainId)
    } catch {
      setAddress(account)
    }
  }, [])

  React.useEffect(() => {
    const installed = hasMetaMask()
    setIsInstalled(installed)
    if (!installed) return

    const init = async () => {
      if (isWalletMarkedDisconnected()) return
      try {
        const accounts: string[] = await window.ethereum.request({ method: 'eth_accounts' })
        if (accounts && accounts.length > 0) {
          await syncAccount(accounts[0])
        }
      } catch {
        // Ignore silent restore errors
      }
    }

    init()

    const handleAccountsChanged = (accounts: string[]) => {
      if (!accounts || accounts.length === 0) {
        markWalletDisconnected(true)
        void syncAccount(null)
      } else {
        markWalletDisconnected(false)
        void syncAccount(accounts[0])
      }
    }

    const handleChainChanged = (hexChainId: string) => {
      const nextChainId = parseInt(hexChainId, 16)
      setChainId(Number.isNaN(nextChainId) ? null : nextChainId)
      setAddress(prev => {
        if (prev) {
          void syncAccount(prev)
        }
        return prev
      })
    }

    window.ethereum.on?.('accountsChanged', handleAccountsChanged)
    window.ethereum.on?.('chainChanged', handleChainChanged)

    return () => {
      window.ethereum.removeListener?.('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener?.('chainChanged', handleChainChanged)
    }
  }, [syncAccount])

  const connect = React.useCallback(async (): Promise<string | null> => {
    setError(null)
    if (!hasMetaMask()) {
      setIsInstalled(false)
      setError('Không tìm thấy ví MetaMask. Vui lòng cài đặt tiện ích MetaMask trên trình duyệt.')
      return null
    }

    try {
      setIsConnecting(true)
      markWalletDisconnected(false)
      const accounts: string[] = await window.ethereum.request({
        method: 'eth_requestAccounts'
      })

      if (!accounts || accounts.length === 0) {
        setError('Không có tài khoản MetaMask nào được chọn.')
        return null
      }

      await syncAccount(accounts[0])
      return accounts[0]
    } catch (err: any) {
      setError(formatMetaMaskError(err))
      return null
    } finally {
      setIsConnecting(false)
    }
  }, [syncAccount])

  const disconnect = React.useCallback(() => {
    markWalletDisconnected(true)
    setAddress(null)
    setBalance(null)
    setChainId(null)
    setError(null)
  }, [])

  const switchNetwork = React.useCallback(async () => {
    setError(null)
    try {
      await switchToHardhatNetwork()
      if (address) {
        await syncAccount(address)
      }
    } catch (err: any) {
      setError(formatMetaMaskError(err))
    }
  }, [address, syncAccount])

  const signMessage = React.useCallback(async (message: string): Promise<string> => {
    const provider = getBrowserProvider()
    const signer = await provider.getSigner()
    return signer.signMessage(message)
  }, [])

  const clearError = React.useCallback(() => setError(null), [])

  const value: WalletContextValue = {
    address,
    balance,
    chainId,
    networkName: getNetworkLabel(chainId),
    isCorrectNetwork: chainId === HARDHAT_CHAIN_ID,
    isInstalled,
    isConnecting,
    error,
    clearError,
    connect,
    disconnect,
    switchNetwork,
    signMessage
  }

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet(): WalletContextValue {
  const ctx = React.useContext(WalletContext)
  if (!ctx) {
    throw new Error('useWallet phải được sử dụng bên trong WalletProvider.')
  }
  return ctx
}
