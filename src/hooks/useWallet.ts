import { useAccount, useBalance, useDisconnect, useEnsName } from 'wagmi'

export function useWallet() {
  const { address, chain, isConnected } = useAccount()
  const { data: balance } = useBalance({
    address,
    query: {
      enabled: Boolean(address)
    }
  })
  const { data: ensName } = useEnsName({
    address,
    chainId: 1,
    query: {
      enabled: Boolean(address)
    }
  })
  const { disconnect } = useDisconnect()

  return {
    address,
    chain,
    balance,
    ensName,
    isConnected,
    disconnect
  }
}
