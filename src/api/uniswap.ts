import type { SimulationResult, TxPlan } from '../types/execution'

const TOKEN_ADDRESSES: Record<string, string> = {
  ETH: '0x4200000000000000000000000000000000000006',
  WETH: '0x4200000000000000000000000000000000000006',
  USDC: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  USDT: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2',
  DAI: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
  WBTC: '0x1ceA84203673764244E05693e42E6Ace62bE9BA5'
}

const DECIMALS: Record<string, number> = {
  ETH: 18,
  WETH: 18,
  USDC: 6,
  USDT: 6,
  DAI: 18,
  WBTC: 8
}

const QUOTER_V2 = '0x3d4e44Eb1374240CE5F1B136Cf395a8B7C2c747b'
const SWAP_ROUTER = '0x2626664c2603336E57B271c5C0b26F421741e481'
const FEE_TIERS = [500, 3000, 10000]

function getRpcUrl(): string {
  const alchemyKey = import.meta.env.VITE_ALCHEMY_API_KEY
  if (!alchemyKey) throw new Error('VITE_ALCHEMY_API_KEY not set')
  return `https://base-mainnet.g.alchemy.com/v2/${alchemyKey}`
}

async function rpcCall<T>(method: string, params: unknown[]): Promise<T> {
  const response = await fetch(getRpcUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method,
      params
    })
  })
  const json = await response.json()
  if (json.error) throw new Error(json.error.message ?? 'RPC call failed')
  return json.result as T
}

function toAmountUnits(amount: number, decimals: number): bigint {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Amount must be greater than 0')
  return BigInt(Math.floor(amount * 10 ** decimals))
}

function formatUnits(value: bigint, decimals: number, displayDecimals: number): string {
  const divisor = 10n ** BigInt(decimals)
  const whole = value / divisor
  const fraction = value % divisor
  const padded = fraction.toString().padStart(decimals, '0').slice(0, displayDecimals)
  return displayDecimals > 0 ? `${whole.toString()}.${padded}` : whole.toString()
}

function addressWord(address: string): string {
  return address.toLowerCase().replace(/^0x/, '').padStart(64, '0')
}

function uintWord(value: bigint | number): string {
  return BigInt(value).toString(16).padStart(64, '0')
}

async function getErc20Balance(token: string, owner: string): Promise<bigint> {
  const data = `0x70a08231${addressWord(owner)}`
  const result = await rpcCall<string>('eth_call', [{ to: token, data }, 'latest'])
  return BigInt(result)
}

async function quoteExactInputSingle(
  tokenIn: string,
  tokenOut: string,
  amountInHex: string,
  fee: number
): Promise<bigint | null> {
  const data = `0xc6a5026a${addressWord(tokenIn)}${addressWord(tokenOut)}${amountInHex}${uintWord(fee)}${'0'.repeat(64)}`
  const result = await rpcCall<string>('eth_call', [{ to: QUOTER_V2, data }, 'latest'])
  if (!result || result === '0x') return null
  const amountOut = BigInt(`0x${result.slice(2, 66)}`)
  return amountOut > 0n ? amountOut : null
}

export async function getTokenBalance(symbol: string, walletAddress: string): Promise<number> {
  const normalized = symbol.toUpperCase()
  const decimals = DECIMALS[normalized] ?? 18
  const token = TOKEN_ADDRESSES[normalized]
  if (!token) throw new Error(`Unsupported token: ${symbol}`)

  const raw = normalized === 'ETH'
    ? BigInt(await rpcCall<string>('eth_getBalance', [walletAddress, 'latest']))
    : await getErc20Balance(token, walletAddress)

  return Number(raw) / 10 ** decimals
}

export async function getQuote(
  tokenInSymbol: string,
  tokenOutSymbol: string,
  amountInEther: number,
  walletAddress?: string
): Promise<SimulationResult> {
  const tokenInKey = tokenInSymbol.toUpperCase()
  const tokenOutKey = tokenOutSymbol.toUpperCase()
  const tokenIn = TOKEN_ADDRESSES[tokenInKey]
  const tokenOut = TOKEN_ADDRESSES[tokenOutKey]

  if (!tokenIn) throw new Error(`Unsupported tokenIn: ${tokenInSymbol}`)
  if (!tokenOut) throw new Error(`Unsupported tokenOut: ${tokenOutSymbol}`)

  const decimalsIn = DECIMALS[tokenInKey] ?? 18
  const amountIn = toAmountUnits(amountInEther, decimalsIn)
  const amountInHex = uintWord(amountIn)
  let bestQuote: { amountOut: bigint; fee: number } | null = null

  for (const fee of FEE_TIERS) {
    try {
      const amountOut = await quoteExactInputSingle(tokenIn, tokenOut, amountInHex, fee)
      if (amountOut && (!bestQuote || amountOut > bestQuote.amountOut)) {
        bestQuote = { amountOut, fee }
      }
    } catch {
      continue
    }
  }

  if (!bestQuote) {
    throw new Error(`No Uniswap v3 pool found for ${tokenInSymbol}→${tokenOutSymbol} on Base`)
  }

  const decimalsOut = DECIMALS[tokenOutKey] ?? 18
  const amountOutFormatted = formatUnits(bestQuote.amountOut, decimalsOut, decimalsOut <= 6 ? 2 : 6)
  let priceImpact = 0

  try {
    const smallAmount = amountIn / 100n > 0n ? amountIn / 100n : 1n
    const smallQuote = await quoteExactInputSingle(tokenIn, tokenOut, uintWord(smallAmount), bestQuote.fee)
    if (smallQuote) {
      const quotedRate = Number(bestQuote.amountOut) / Number(amountIn)
      const spotRateApprox = Number(smallQuote) / Number(smallAmount)
      priceImpact = Math.max(0, Math.round((1 - quotedRate / spotRateApprox) * 10_000) / 100)
    }
  } catch {
    priceImpact = 0
  }

  let estimatedGas = 'unavailable'

  try {
    if (walletAddress) {
      const swapData = buildSwapData(tokenIn, tokenOut, bestQuote.fee, amountInHex, walletAddress)
      const gas = await rpcCall<string>('eth_estimateGas', [{
        from: walletAddress,
        to: SWAP_ROUTER,
        data: swapData,
        value: tokenInKey === 'ETH' ? `0x${amountIn.toString(16)}` : '0x0'
      }])
      estimatedGas = BigInt(gas).toString()
    }
  } catch {
    // Gas estimation can fail when allowances are missing; keep the quote without inventing gas.
  }

  return {
    tokenIn: tokenInKey,
    tokenOut: tokenOutKey,
    amountIn: amountInEther.toFixed(4),
    expectedAmountOut: amountOutFormatted,
    priceImpact,
    estimatedGas,
    route: [tokenInKey, String(bestQuote.fee), tokenOutKey],
    slippage: 0.5
  }
}

export async function getQuoteForWalletPercent(
  tokenInSymbol: string,
  tokenOutSymbol: string,
  amountPercent: number,
  walletAddress: string
): Promise<SimulationResult> {
  if (amountPercent <= 0 || amountPercent > 100) {
    throw new Error('amountPercent must be between 1 and 100')
  }
  const balance = await getTokenBalance(tokenInSymbol, walletAddress)
  const amountIn = balance * (amountPercent / 100)
  if (amountIn <= 0) throw new Error(`No ${tokenInSymbol.toUpperCase()} balance available to quote`)
  return getQuote(tokenInSymbol, tokenOutSymbol, amountIn, walletAddress)
}

function buildSwapData(
  tokenIn: string,
  tokenOut: string,
  fee: number,
  amountInHex: string,
  recipient: string,
  slippageBps = 50
): string {
  void slippageBps
  const deadline = Math.floor(Date.now() / 1000) + 1800
  return `0x414bf389${addressWord(tokenIn)}${addressWord(tokenOut)}${uintWord(fee)}${addressWord(recipient)}${uintWord(deadline)}${amountInHex}${'0'.repeat(64)}${'0'.repeat(64)}`
}

export async function buildSwapCalldata(
  simulation: SimulationResult,
  recipient: string
): Promise<TxPlan> {
  getRpcUrl()

  const tokenIn = TOKEN_ADDRESSES[simulation.tokenIn]
  const tokenOut = TOKEN_ADDRESSES[simulation.tokenOut]
  if (!tokenIn || !tokenOut) throw new Error('Unsupported token pair for swap calldata')

  const decimalsIn = DECIMALS[simulation.tokenIn] ?? 18
  const amountIn = toAmountUnits(parseFloat(simulation.amountIn), decimalsIn)
  const feeFromRoute = Number(simulation.route.find((item) => /^\d+$/.test(item)))
  const fee = FEE_TIERS.includes(feeFromRoute) ? feeFromRoute : 500
  const data = buildSwapData(tokenIn, tokenOut, fee, uintWord(amountIn), recipient)

  return {
    to: SWAP_ROUTER,
    data,
    value: simulation.tokenIn === 'ETH' ? `0x${amountIn.toString(16)}` : '0x0',
    chainId: 8453,
    description: `Swap ${simulation.amountIn} ${simulation.tokenIn} → ${simulation.expectedAmountOut} ${simulation.tokenOut}`
  }
}

export default getQuote
