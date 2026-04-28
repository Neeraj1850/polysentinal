import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AgentDebate from '../components/agents/AgentDebate'
import SimulationCard from '../components/execution/SimulationCard'
import TxConfirmModal from '../components/execution/TxConfirmModal'
import LoadingDots from '../components/shared/LoadingDots'
import MonoButton from '../components/shared/MonoButton'
import StatusPill from '../components/shared/StatusPill'
import useAgentRun from '../hooks/useAgentRun'
import { formatPercent, formatTimestamp } from '../utils/format'
import { priceToPercent } from '../utils/odds'

const STATUS_COPY = {
  running: 'Agents Analyzing',
  simulating: 'Fetching Live Quote',
  awaiting_approval: 'Awaiting Your Approval',
  executing: 'Executing Onchain',
  complete: 'Complete',
  aborted: 'Aborted'
} as const

function AgentRun() {
  const { runId } = useParams<{ runId: string }>()
  const { run, handleApprove, handleAbort } = useAgentRun(runId ?? '')
  const navigate = useNavigate()
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [isExecuting, setIsExecuting] = useState(false)
  const [executionError, setExecutionError] = useState<string | null>(null)

  async function handleModalConfirm() {
    setIsExecuting(true)
    setExecutionError(null)
    try {
      await handleApprove()
      setShowConfirmModal(false)
    } catch (error) {
      setExecutionError(error instanceof Error ? error.message : 'Execution failed.')
    } finally {
      setIsExecuting(false)
    }
  }

  if (!run) {
    return (
      <div className="flex h-64 items-center justify-center text-zinc-600">
        <LoadingDots />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col gap-0">
      <div className="flex shrink-0 items-center justify-between border-b border-[#1a1a1a] bg-[#0a0a0a] px-6 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500">
            Signal Detected · {formatTimestamp(run.triggeredAt)}
          </span>
          <span className="line-clamp-1 text-sm font-medium text-white">
            {run.signal.marketTitle}
          </span>
        </div>

        <div className="flex items-center gap-6 font-mono text-sm">
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase text-zinc-600">Current</span>
            <span className="text-lg font-semibold text-white">
              {priceToPercent(run.signal.price)}
            </span>
          </div>
          <div className="text-zinc-700">vs</div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase text-zinc-600">
              Threshold
            </span>
            <span className="text-lg text-zinc-400">
              {formatPercent(run.signal.threshold, 0)}
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase text-zinc-600">24h Δ</span>
            <span className="text-sm text-zinc-300">
              {run.signal.delta24h > 0 ? '+' : ''}
              {run.signal.delta24h}pp
            </span>
          </div>
        </div>

        <StatusPill
          text={STATUS_COPY[run.status]}
          variant={run.status === 'awaiting_approval' ? 'active' : 'muted'}
        />
      </div>

      <div className="relative flex-1 overflow-hidden p-6">
        <AgentDebate run={run} />
        {run.status === 'executing' ? (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40">
            <div className="flex flex-col items-center gap-3">
              <LoadingDots />
              <span className="text-xs text-zinc-400">
                Broadcasting transaction...
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-[#1a1a1a] bg-[#0a0a0a] px-6 py-4">
        {run.verdict ? (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-zinc-500">Risk Assessment</span>
            <span className="text-sm text-white">
              {run.verdict.shouldAct ? 'Action Recommended' : 'No Action Needed'}
              {' '}
              <span className="text-zinc-500">
                ({Math.round(run.verdict.confidence * 100)}% confidence)
              </span>
            </span>
          </div>
        ) : (
          <span className="text-xs text-zinc-600">Agents working...</span>
        )}

        {run.simulation ? (
          <SimulationCard compact simulation={run.simulation} />
        ) : (
          <div />
        )}

        {run.status === 'aborted' ? (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>Run aborted.</span>
            <button
              className="text-white underline underline-offset-2 transition-colors hover:text-zinc-300"
              onClick={() => navigate('/policies')}
              type="button"
            >
              Back to Policies
            </button>
          </div>
        ) : run.status === 'complete' ? (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span>✓ Transaction complete.</span>
            <button
              className="text-white underline underline-offset-2 transition-colors hover:text-zinc-300"
              onClick={() => navigate('/audit')}
              type="button"
            >
              View in Audit Trail →
            </button>
          </div>
        ) : (
          <div className="flex gap-3">
            <MonoButton
              disabled={['complete', 'aborted', 'executing'].includes(run.status)}
              onClick={handleAbort}
              variant="ghost"
            >
              Abort
            </MonoButton>
            <MonoButton
              disabled={run.status !== 'awaiting_approval'}
              onClick={() => {
                setExecutionError(null)
                setShowConfirmModal(true)
              }}
              variant="primary"
            >
              {run.status === 'executing' ? <LoadingDots /> : 'Approve & Execute'}
            </MonoButton>
          </div>
        )}
      </div>

      {showConfirmModal && run.verdict && run.simulation ? (
        <TxConfirmModal
          error={executionError}
          isExecuting={isExecuting}
          onCancel={() => setShowConfirmModal(false)}
          onConfirm={() => void handleModalConfirm()}
          simulation={run.simulation}
          verdict={run.verdict}
        />
      ) : null}
    </div>
  )
}

export default AgentRun
