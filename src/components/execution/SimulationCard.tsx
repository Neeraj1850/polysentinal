import { TOKEN_LIST } from '../../config/constants'
import type { SimulationResult } from '../../types/execution'

interface SimulationCardProps {
  simulation: SimulationResult
  compact?: boolean
}

function SimulationCard({ simulation, compact }: SimulationCardProps) {
  const tokens = Object.values(TOKEN_LIST.base)
  const tokenLabel = (address: string) =>
    tokens.find((token) => token.address.toLowerCase() === address.toLowerCase())?.symbol ?? 'TOKEN'

  return (
    <div className="rounded-xl border border-zinc-800 bg-black p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Simulation</p>
      <p className="mt-2 text-white">
        {simulation.amountIn} {tokenLabel(simulation.tokenIn)} → {simulation.expectedAmountOut} {tokenLabel(simulation.tokenOut)}
      </p>
      <p className="mt-1 text-sm text-zinc-400">
        Impact {simulation.priceImpact.toFixed(2)}% · Gas {simulation.estimatedGas} · Slippage {simulation.slippage.toFixed(2)}%
      </p>
      {compact ? null : <p className="mt-2 font-mono text-xs text-zinc-500">{simulation.route.join(' → ')}</p>}
    </div>
  )
}

export default SimulationCard
