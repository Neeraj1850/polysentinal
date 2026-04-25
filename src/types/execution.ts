export interface SimulationResult {
  tokenIn: string
  tokenOut: string
  amountIn: string
  expectedAmountOut: string
  priceImpact: number
  estimatedGas: string
  route: string[]
  slippage: number
}

export interface TxPlan {
  to: string
  data: string
  value: string
  chainId: number
  description: string
}

export interface TxReceipt {
  hash: string
  blockNumber: number
  gasUsed: string
  status: 'success' | 'reverted'
  explorerUrl: string
}
