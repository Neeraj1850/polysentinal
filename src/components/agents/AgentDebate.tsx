import type { AgentRole, AgentRun, AgentVerdict } from '../../types/agent'
import type { SimulationResult } from '../../types/execution'
import StatusPill from '../shared/StatusPill'
import AgentMessage from './AgentMessage'
import AgentStatusBar from './AgentStatusBar'

interface AgentDebateProps {
  run: AgentRun
}

const COLUMN_CONFIG: Record<AgentRole, { label: string; description: string }> = {
  research: { label: 'Research', description: 'Market signal analysis' },
  risk: { label: 'Risk', description: 'Action assessment' },
  execution: { label: 'Execution', description: 'Transaction safety' }
}

function VerdictCard({ verdict }: { verdict: AgentVerdict }) {
  return (
    <div className="mt-2 flex flex-col gap-2 border-t border-[#1a1a1a] pt-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-zinc-500">
          Verdict
        </span>
        <StatusPill
          text={verdict.shouldAct ? 'Act' : 'Wait'}
          variant={verdict.shouldAct ? 'active' : 'muted'}
        />
      </div>
      <div className="h-1 w-full rounded-full bg-zinc-800">
        <div
          className="h-1 rounded-full bg-white transition-all duration-500"
          style={{ width: `${Math.round(verdict.confidence * 100)}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-zinc-600">
        <span>Confidence</span>
        <span>{Math.round(verdict.confidence * 100)}%</span>
      </div>
      <span className={`self-start rounded-full border px-2 py-0.5 text-[10px] ${
        verdict.urgency === 'high'
          ? 'border-zinc-600 bg-zinc-800 text-zinc-300'
          : 'border-zinc-700 text-zinc-500'
      }`}>
        {verdict.urgency.toUpperCase()} urgency
      </span>
    </div>
  )
}

function SimulationMini({ simulation }: { simulation: SimulationResult }) {
  return (
    <div className="mt-2 border-t border-[#1a1a1a] pt-3">
      <span className="text-[10px] uppercase tracking-wider text-zinc-500">
        Live Quote
      </span>
      <div className="mt-2 font-mono text-xs text-zinc-300">
        {simulation.amountIn} {simulation.tokenIn}
        {' → '}
        {simulation.expectedAmountOut} {simulation.tokenOut}
      </div>
      <div className="mt-1 text-[10px] text-zinc-600">
        Impact: {simulation.priceImpact}% · Gas:{' '}
        {Number.isFinite(Number(simulation.estimatedGas))
          ? parseInt(simulation.estimatedGas).toLocaleString()
          : simulation.estimatedGas}
      </div>
    </div>
  )
}

function AgentColumn({ run, role }: { run: AgentRun; role: AgentRole }) {
  const messages = run.messages.filter((message) => message.role === role)
  const status = run.agentStatuses[role]
  const config = COLUMN_CONFIG[role]

  return (
    <div className="flex min-h-[400px] flex-col gap-3 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] p-4">
      <AgentStatusBar role={role} status={status} label={config.label} />

      <p className="text-[10px] uppercase tracking-wider text-zinc-600">
        {config.description}
      </p>

      <div className="flex max-h-[500px] flex-1 flex-col gap-4 overflow-y-auto pr-1">
        {messages.length === 0 && status === 'idle' ? (
          <div className="mt-4 text-xs italic text-zinc-700">
            Waiting for previous agent...
          </div>
        ) : null}
        {messages.map((message) => (
          <AgentMessage key={message.id} message={message} />
        ))}
      </div>

      {role === 'risk' && run.verdict ? (
        <VerdictCard verdict={run.verdict} />
      ) : null}

      {role === 'execution' && run.simulation ? (
        <SimulationMini simulation={run.simulation} />
      ) : null}
    </div>
  )
}

function AgentDebate({ run }: AgentDebateProps) {
  return (
    <div className="grid h-full grid-cols-3 gap-4">
      {(['research', 'risk', 'execution'] as AgentRole[]).map((role) => (
        <AgentColumn key={role} run={run} role={role} />
      ))}
    </div>
  )
}

export default AgentDebate
