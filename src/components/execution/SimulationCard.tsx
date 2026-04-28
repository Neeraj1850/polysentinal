import type { SimulationResult } from '../../types/execution'

interface SimulationCardProps {
  simulation: SimulationResult
  compact?: boolean
}

function formatGas(value: string): string {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed.toLocaleString() : value
}

function SimulationCard({ simulation, compact = false }: SimulationCardProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-3 font-mono text-xs text-zinc-300">
        <span>
          {simulation.amountIn} {simulation.tokenIn}
        </span>
        <span className="text-zinc-600">→</span>
        <span>
          {simulation.expectedAmountOut} {simulation.tokenOut}
        </span>
        <span className="text-zinc-600">·</span>
        <span className="text-zinc-500">
          {simulation.priceImpact.toFixed(2)}% impact
        </span>
        <span className="text-zinc-600">·</span>
        <span className="text-zinc-500">
          {formatGas(simulation.estimatedGas)} gas
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <span className="text-[10px] uppercase tracking-widest text-zinc-500">
        Simulated Transaction
      </span>

      <div className="flex items-center gap-3">
        <div className="flex flex-col">
          <span className="text-[10px] text-zinc-600">Send</span>
          <span className="font-mono text-lg font-semibold text-white">
            {simulation.amountIn}
          </span>
          <span className="text-xs text-zinc-400">{simulation.tokenIn}</span>
        </div>

        <span className="mt-3 text-lg text-zinc-600">→</span>

        <div className="flex flex-col">
          <span className="text-[10px] text-zinc-600">Receive</span>
          <span className="font-mono text-lg font-semibold text-white">
            {simulation.expectedAmountOut}
          </span>
          <span className="text-xs text-zinc-400">{simulation.tokenOut}</span>
        </div>
      </div>

      <div className="border-t border-zinc-800" />

      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {[
          ['Price Impact', `${simulation.priceImpact.toFixed(2)}%`],
          ['Slippage', `${simulation.slippage}%`],
          ['Est. Gas', formatGas(simulation.estimatedGas)],
          ['Route', simulation.route.join(' → ')]
        ].map(([label, value]) => (
          <div className="flex flex-col gap-0.5" key={label}>
            <span className="text-[10px] text-zinc-600">{label}</span>
            <span className="font-mono text-xs text-zinc-300">{value}</span>
          </div>
        ))}
      </div>

      {simulation.priceImpact > 1 ? (
        <div className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-400">
          Price impact above 1% — review carefully before approving.
        </div>
      ) : null}
    </div>
  )
}

export default SimulationCard
