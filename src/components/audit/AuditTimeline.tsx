import type { ReactNode } from 'react'
import type { AuditEntry } from '../../types/audit'
import { formatTimestamp } from '../../utils/format'
import { priceToPercent } from '../../utils/odds'
import ExecutionResult from '../execution/ExecutionResult'
import SimulationCard from '../execution/SimulationCard'

interface AuditTimelineProps {
  entry: AuditEntry
}

interface TimelineNodeProps {
  label: string
  timestamp?: number
  isLast?: boolean
  children: ReactNode
}

function TimelineNode({ label, timestamp, isLast = false, children }: TimelineNodeProps) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-white" />
        {!isLast ? (
          <div className="mb-0 mt-1 w-px flex-1 bg-[#1a1a1a]" />
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 pb-6">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
            {label}
          </span>
          {timestamp ? (
            <span className="text-[10px] text-zinc-700">
              {formatTimestamp(timestamp)}
            </span>
          ) : null}
        </div>
        {children}
      </div>
    </div>
  )
}

function AuditTimeline({ entry }: AuditTimelineProps) {
  return (
    <div className="flex flex-col">
      <TimelineNode label="Signal Detected" timestamp={entry.timestamp}>
        <div className="flex flex-col gap-2 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <span className="text-sm font-medium text-white">
            {entry.signal.marketTitle}
          </span>
          <div className="mt-1 grid grid-cols-3 gap-3">
            {[
              ['Outcome', entry.signal.outcome],
              ['Price', priceToPercent(entry.signal.price)],
              ['Threshold', `${entry.signal.threshold}%`],
              ['Direction', entry.signal.direction === 'above' ? 'Crossed Above' : 'Crossed Below'],
              ['24h Change', `${entry.signal.delta24h > 0 ? '+' : ''}${entry.signal.delta24h}pp`]
            ].map(([label, value]) => (
              <div className="flex flex-col gap-0.5" key={label}>
                <span className="text-[10px] text-zinc-600">{label}</span>
                <span className="font-mono text-xs text-zinc-300">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </TimelineNode>

      <TimelineNode label="Research Context" timestamp={entry.timestamp}>
        <div className="flex flex-col gap-2 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <span className="text-sm text-white">Market context captured</span>
          <p className="text-xs leading-relaxed text-zinc-400">
            The run recorded the triggering market, current probability,
            threshold, and 24h move before risk assessment. Full agent stream is
            retained in the live run session while this audit stores the
            decision record.
          </p>
        </div>
      </TimelineNode>

      <TimelineNode label="Agent Verdict" timestamp={entry.timestamp}>
        <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white">
              {entry.agentVerdict.shouldAct
                ? 'Action Recommended'
                : 'No Action Needed'}
            </span>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] ${
              entry.agentVerdict.urgency === 'high'
                ? 'border-zinc-600 bg-zinc-800 text-zinc-300'
                : 'border-zinc-700 text-zinc-500'
            }`}>
              {entry.agentVerdict.urgency.toUpperCase()} urgency
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>Confidence</span>
              <span>{Math.round(entry.agentVerdict.confidence * 100)}%</span>
            </div>
            <div className="h-1 w-full rounded-full bg-zinc-800">
              <div
                className="h-1 rounded-full bg-white"
                style={{ width: `${Math.round(entry.agentVerdict.confidence * 100)}%` }}
              />
            </div>
          </div>

          <p className="text-xs leading-relaxed text-zinc-400">
            {entry.agentVerdict.reasoning}
          </p>

          <div className="font-mono text-[10px] text-zinc-600">
            Recommended: {entry.agentVerdict.recommendedAction.replace(/_/g, ' ')}
          </div>
        </div>
      </TimelineNode>

      <TimelineNode label="Transaction Simulation" timestamp={entry.timestamp}>
        {entry.simulation ? (
          <SimulationCard compact={false} simulation={entry.simulation} />
        ) : (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3">
            <span className="text-xs text-zinc-500">
              No transaction simulation was required for this action.
            </span>
          </div>
        )}
      </TimelineNode>

      <TimelineNode
        isLast
        label={entry.outcome === 'executed'
          ? 'Executed Onchain'
          : entry.outcome === 'aborted'
            ? 'Aborted'
            : 'Skipped'}
        timestamp={entry.txReceipt ? entry.timestamp : undefined}
      >
        {entry.txReceipt && entry.simulation ? (
          <ExecutionResult receipt={entry.txReceipt} simulation={entry.simulation} />
        ) : (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3">
            <span className="text-xs text-zinc-500">
              {entry.outcome === 'aborted'
                ? 'Run was aborted before execution.'
                : 'No transaction was sent.'}
            </span>
          </div>
        )}
      </TimelineNode>
    </div>
  )
}

export default AuditTimeline
