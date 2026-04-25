import type { AgentRun } from '../../types/agent'
import type { AuditEntry as AuditEntryType } from '../../types/audit'
import AuditEntry from './AuditEntry'

interface AuditTimelineProps {
  run?: AgentRun
  entry?: AuditEntryType
}

function AuditTimeline({ run, entry }: AuditTimelineProps) {
  if (!entry) return null

  return (
    <div className="flex flex-col gap-6">
      <AuditEntry subtitle={new Date(entry.timestamp).toLocaleString()} title="Signal">
        {entry.signal.marketTitle} at {Math.round(entry.signal.price * 100)}% versus {entry.signal.threshold}%.
      </AuditEntry>
      <AuditEntry subtitle="Research Agent" title="Research Output">
        {run?.messages.filter((message) => message.role === 'research').map((message) => message.content).join(' ')}
      </AuditEntry>
      <AuditEntry subtitle={`Confidence ${Math.round(entry.agentVerdict.confidence * 100)}%`} title="Risk Verdict">
        {entry.agentVerdict.reasoning}
      </AuditEntry>
      {entry.simulation ? (
        <AuditEntry subtitle={`Impact ${entry.simulation.priceImpact.toFixed(2)}%`} title="Simulation">
          {entry.simulation.amountIn} → {entry.simulation.expectedAmountOut} via {entry.simulation.route.join(' → ')}
        </AuditEntry>
      ) : null}
      <AuditEntry subtitle={entry.outcome} title="Execution">
        {entry.txReceipt
          ? entry.txReceipt.hash
          : entry.outcome === 'executed'
            ? 'Policy was executed as an offchain control action without an onchain receipt.'
            : 'Skipped or aborted before execution.'}
      </AuditEntry>
    </div>
  )
}

export default AuditTimeline
