export const POLYMARKET_CLOB_URL = 'https://clob.polymarket.com'
export const POLYMARKET_GAMMA_URL = 'https://gamma-api.polymarket.com'
export const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
export const ANTHROPIC_MODEL = 'claude-sonnet-4-20250514'

export const LOCAL_STORAGE_KEYS = {
  anthropic: 'ps_anthropic_key',
  polymarket: 'ps_polymarket_key',
  policies: 'ps_policies',
  agentRuns: 'ps_agent_runs',
  audit: 'ps_audit',
  settings: 'ps_settings'
} as const

export const PRESEEDED_QUERIES = [
  'Will the Fed cut rates by July 2025?',
  'Will BTC reach $100k by end of 2025?'
] as const

export const DEFAULT_SLIPPAGE = 0.5

export const TOKEN_LIST = {
  base: {
    ETH: { symbol: 'ETH', address: '0x4200000000000000000000000000000000000006', decimals: 18 },
    USDC: { symbol: 'USDC', address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', decimals: 6 },
    USDT: { symbol: 'USDT', address: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2', decimals: 6 },
    DAI: { symbol: 'DAI', address: '0x50c5725949A6F0c72E6C4b1A6f6bFB5bB4cBa0C', decimals: 18 }
  },
  polygon: {
    ETH: { symbol: 'ETH', address: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619', decimals: 18 },
    USDC: { symbol: 'USDC', address: '0x3c499c542cef5e3811e1192ce70d8cc03d5c3359', decimals: 6 },
    USDT: { symbol: 'USDT', address: '0xc2132D05D31c914a87C6611C10748AaCbbaA4aB', decimals: 6 },
    DAI: { symbol: 'DAI', address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063', decimals: 18 }
  }
} as const
