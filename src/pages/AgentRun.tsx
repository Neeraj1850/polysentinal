import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AgentDebate from '../components/agents/AgentDebate'
import AgentStatusBar from '../components/agents/AgentStatusBar'
import ExecutionResult from '../components/execution/ExecutionResult'
import SimulationCard from '../components/execution/SimulationCard'
import TxConfirmModal from '../components/execution/TxConfirmModal'
import MonoButton from '../components/shared/MonoButton'
import { useAgentRun } from '../hooks/useAgentRun'
import { usePolicy } from '../hooks/usePolicy'
import type { TxReceipt } from '../types/execution'

function AgentRun() {
  const navigate = useNavigate()
  const { runId } = useParams()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { currentRun, runs, approveRun, abortRun } = useAgentRun()
  const { policies } = usePolicy()
  const run = useMemo(
    () => runs.find((item) => item.id === runId) ?? (currentRun?.id === runId ? currentRun : null),
    [currentRun, runId, runs]
  )
  const policy = policies.find((item) => item.id === run?.policyId)
  const [receipt, setReceipt] = useState<TxReceipt | null>(null)

  if (!run || !policy) {
    return <div className="panel text-zinc-400">No active run found for this route.</div>
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <section className="panel flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Signal Detected</p>
          <h2 className="mt-2 font-semibold tracking-tight text-white">{run.signal.marketTitle}</h2>
          <p className="mt-1 text-zinc-400">
            {Math.round(run.signal.price * 100)}% vs {run.signal.threshold}% trigger
          </p>
          <p className="mt-2 font-mono text-xs text-zinc-500">{run.id}</p>
        </div>
        <AgentStatusBar run={run} />
      </section>

      <AgentDebate run={run} />

      <section className="panel flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <p className="text-sm text-zinc-300">
          Risk Agent: {run.verdict?.shouldAct ? 'Action Recommended' : 'Wait'} ({Math.round((run.verdict?.confidence ?? 0) * 100)}% confidence)
        </p>
        {run.simulation ? <SimulationCard compact simulation={run.simulation} /> : null}
        <div className="flex gap-3">
          <MonoButton onClick={() => { abortRun(run, policy); navigate('/audit') }} variant="ghost">Abort</MonoButton>
          <MonoButton onClick={() => setIsModalOpen(true)}>Approve & Execute</MonoButton>
        </div>
      </section>

      {receipt ? <ExecutionResult receipt={receipt} /> : null}
      <TxConfirmModal
        isSubmitting={isSubmitting}
        onConfirm={async () => {
          setIsSubmitting(true)
          const nextReceipt = await approveRun(run, policy)
          setIsSubmitting(false)
          setIsModalOpen(false)
          setReceipt(nextReceipt ?? null)
          navigate(`/audit/${run.id}`)
        }}
        onOpenChange={setIsModalOpen}
        open={isModalOpen}
        simulation={run.simulation}
      />
    </div>
  )
}

export default AgentRun
