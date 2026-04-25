import { CurrencyAmount, Token, TradeType } from '@uniswap/sdk-core'
import { Pool, Route, Trade } from '@uniswap/v3-sdk'
import { encodeFunctionData, parseUnits } from 'viem'
import { base } from 'wagmi/chains'
import { DEFAULT_SLIPPAGE, TOKEN_LIST } from '../config/constants'
import type { SimulationResult, TxPlan } from '../types/execution'

const swapRouterAbi = [
  {
    inputs: [
      {
        components: [
          { name: 'tokenIn', type: 'address' },
          { name: 'tokenOut', type: 'address' },
          { name: 'fee', type: 'uint24' },
          { name: 'recipient', type: 'address' },
          { name: 'deadline', type: 'uint256' },
          { name: 'amountIn', type: 'uint256' },
          { name: 'amountOutMinimum', type: 'uint256' },
          { name: 'sqrtPriceLimitX96', type: 'uint160' }
        ],
        name: 'params',
        type: 'tuple'
      }
    ],
    name: 'exactInputSingle',
    outputs: [{ name: 'amountOut', type: 'uint256' }],
    stateMutability: 'payable',
    type: 'function'
  }
] as const

function symbolFor(address: string): string {
  const entries = Object.values(TOKEN_LIST.base)
  return entries.find((token) => token.address.toLowerCase() === address.toLowerCase())?.symbol ?? 'TOKEN'
}

function demoRate(tokenIn: string, tokenOut: string): number {
  const pair = `${symbolFor(tokenIn)}-${symbolFor(tokenOut)}`
  if (pair === 'ETH-USDC') return 2372
  if (pair === 'ETH-USDT') return 2368
  if (pair === 'USDC-ETH') return 1 / 2372
  return 1
}

export async function getQuote(
  tokenIn: string,
  tokenOut: string,
  amountIn: string,
  chainId: number
): Promise<SimulationResult> {
  const inToken = new Token(chainId, tokenIn, 18, symbolFor(tokenIn))
  const outToken = new Token(chainId, tokenOut, tokenOut === TOKEN_LIST.base.USDC.address ? 6 : 18, symbolFor(tokenOut))
  const amount = CurrencyAmount.fromRawAmount(inToken, parseUnits(amountIn, 18).toString())
  const rate = demoRate(tokenIn, tokenOut)
  const expectedAmountOut = (Number(amountIn) * rate).toFixed(outToken.decimals === 6 ? 2 : 6)

  try {
    const pool = new Pool(inToken, outToken, 3000, '1', '1', 0)
    const route = new Route([pool], inToken, outToken)
    void Trade.createUncheckedTrade({
      route,
      inputAmount: amount,
      outputAmount: CurrencyAmount.fromRawAmount(outToken, 1),
      tradeType: TradeType.EXACT_INPUT
    })
  } catch {
    // Demo mode uses a deterministic quote when no live pool data is available.
  }

  return {
    tokenIn,
    tokenOut,
    amountIn,
    expectedAmountOut,
    priceImpact: 0.12,
    estimatedGas: '0.0018',
    route: [symbolFor(tokenIn), 'WETH', symbolFor(tokenOut)],
    slippage: DEFAULT_SLIPPAGE
  }
}

export function buildSwapCalldata(
  quote: SimulationResult,
  slippage: number,
  recipient: string
): TxPlan {
  const minOut = Math.max(0, Number(quote.expectedAmountOut) * (1 - slippage / 100))
  const data = encodeFunctionData({
    abi: swapRouterAbi,
    functionName: 'exactInputSingle',
    args: [
      {
        tokenIn: quote.tokenIn as `0x${string}`,
        tokenOut: quote.tokenOut as `0x${string}`,
        fee: 3000,
        recipient: recipient as `0x${string}`,
        deadline: BigInt(Math.floor(Date.now() / 1000) + 60 * 20),
        amountIn: parseUnits(quote.amountIn, 18),
        amountOutMinimum: parseUnits(minOut.toFixed(2), 6),
        sqrtPriceLimitX96: 0n
      }
    ]
  })

  return {
    to: '0x2626664c2603336E57B271c5C0b26F421741e481',
    data,
    value: '0',
    chainId: base.id,
    description: `Swap ${quote.amountIn} ${symbolFor(quote.tokenIn)} to ${symbolFor(quote.tokenOut)}`
  }
}
