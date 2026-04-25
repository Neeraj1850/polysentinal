import { getDefaultConfig } from 'connectkit'
import { createConfig } from 'wagmi'
import { supportedChains } from './chains'

export const wagmiConfig = createConfig(
  getDefaultConfig({
    appName: 'PolySentinel',
    enableAaveAccount: false,
    walletConnectProjectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'polysentinel-demo',
    chains: [...supportedChains],
    ssr: false
  })
)
