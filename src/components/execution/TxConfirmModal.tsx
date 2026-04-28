import type { AgentVerdict } from '../../types/agent'
import type { SimulationResult } from '../../types/execution'
import LoadingDots from '../shared/LoadingDots'
import MonoButton from '../shared/MonoButton'
import SimulationCard from './SimulationCard'

interface TxConfirmModalProps {
  simulation: SimulationResult
  verdict: AgentVerdict
  onConfirm: () => void
  onCancel: () => void
  isExecuting: boolean
  error?: string | null
}

function TxConfirmModal({
  simulation,
  verdict,
  onConfirm,
  onCancel,
  isExecuting,
  error
}: TxConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-[#1a1a1a] bg-[#0a0a0a] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-base font-semibold text-white">
              Confirm Transaction
            </h2>
            <p className="text-xs text-zinc-500">
              Review the swap before signing
            </p>
          </div>
          <button
            className="text-lg leading-none text-zinc-600 transition-colors hover:text-zinc-300 disabled:opacity-40"
            disabled={isExecuting}
            onClick={onCancel}
            type="button"
          >
            ✕
          </button>
        </div>

        <SimulationCard compact={false} simulation={simulation} />

        <div className="flex flex-col gap-1 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500">
            Risk Agent Verdict
          </span>
          <p className="text-xs leading-relaxed text-zinc-300">
            {verdict.reasoning}
          </p>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-[10px] text-zinc-600">
              Confidence: {Math.round(verdict.confidence * 100)}%
            </span>
            <span className="text-[10px] text-zinc-600">·</span>
            <span className="text-[10px] capitalize text-zinc-600">
              Urgency: {verdict.urgency}
            </span>
          </div>
        </div>

        {error ? (
          <div className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-400">
            {error}
          </div>
        ) : null}

        <p className="text-[10px] leading-relaxed text-zinc-700">
          This transaction will be signed by your connected wallet and executed
          on Base mainnet. This action cannot be undone. PolySentinel does not
          custody funds or guarantee execution.
        </p>

        <div className="flex gap-3">
          <MonoButton
            className="flex-1"
            disabled={isExecuting}
            onClick={onCancel}
            variant="ghost"
          >
            Cancel
          </MonoButton>
          <MonoButton
            className="flex-1"
            disabled={isExecuting}
            onClick={onConfirm}
            variant="primary"
          >
            {isExecuting ? (
              <span className="flex items-center justify-center gap-2">
                <LoadingDots /> Executing...
              </span>
            ) : (
              'Sign & Send'
            )}
          </MonoButton>
        </div>
      </div>
    </div>
  )
}

export default TxConfirmModal
