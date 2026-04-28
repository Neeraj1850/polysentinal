import type { SimulationResult, TxReceipt } from '../../types/execution'

interface ExecutionResultProps {
  receipt: TxReceipt
  simulation: SimulationResult
}

function ExecutionResult({ receipt, simulation }: ExecutionResultProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className={`flex items-center gap-3 rounded-xl border px-5 py-4 ${
        receipt.status === 'success'
          ? 'border-white/20 bg-white/5'
          : 'border-zinc-700 bg-zinc-900'
      }`}>
        <span className="text-2xl">
          {receipt.status === 'success' ? '✓' : '✕'}
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-white">
            {receipt.status === 'success'
              ? 'Transaction Confirmed'
              : 'Transaction Reverted'}
          </span>
          <span className="text-xs text-zinc-500">
            Block #{receipt.blockNumber.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">Swapped</span>
          <span className="font-mono text-xs text-white">
            {simulation.amountIn} {simulation.tokenIn}
            {' → '}
            {simulation.expectedAmountOut} {simulation.tokenOut}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">Gas Used</span>
          <span className="font-mono text-xs text-zinc-300">
            {parseInt(receipt.gasUsed).toLocaleString()}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] uppercase tracking-widest text-zinc-600">
          Transaction Hash
        </span>
        <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
          <span className="truncate font-mono text-xs text-zinc-400">
            {receipt.hash}
          </span>
          <a
            className="shrink-0 text-xs text-white underline underline-offset-2 transition-colors hover:text-zinc-300"
            href={receipt.explorerUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            View ↗
          </a>
        </div>
      </div>
    </div>
  )
}

export default ExecutionResult
