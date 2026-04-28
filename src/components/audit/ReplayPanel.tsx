import { useEffect, useState } from 'react'
import type { AgentVerdict } from '../../types/agent'
import type { AuditEntry } from '../../types/audit'
import MonoButton from '../shared/MonoButton'
import SectionHeader from '../shared/SectionHeader'

interface ReplayPanelProps {
  entry: AuditEntry
}

function computeHypotheticalVerdict(entry: AuditEntry, threshold: number): AgentVerdict {
  const currentPrice = entry.signal.price * 100
  const breached = entry.signal.direction === 'above'
    ? currentPrice > threshold
    : currentPrice < threshold
  const distancePP = Math.abs(currentPrice - threshold)
  const confidence = Math.min(
    0.95,
    0.5 + (distancePP / 100) * 2 + Math.abs(entry.signal.delta24h) / 20
  )

  return {
    shouldAct: breached,
    confidence: Math.round(confidence * 100) / 100,
    reasoning: breached
      ? `At threshold ${threshold}%, the signal (${Math.round(currentPrice)}%) would breach by ${distancePP.toFixed(1)}pp. Replay confidence: ${Math.round(confidence * 100)}%.`
      : `At threshold ${threshold}%, the signal (${Math.round(currentPrice)}%) would NOT breach. Replay confidence: ${Math.round(confidence * 100)}%.`,
    recommendedAction: breached ? entry.agentVerdict.recommendedAction : 'alert_only',
    urgency: distancePP > 10 ? 'high' : distancePP > 3 ? 'medium' : 'low'
  }
}

function ReplayPanel({ entry }: ReplayPanelProps) {
  const [hypotheticalThreshold, setHypotheticalThreshold] = useState(entry.signal.threshold)
  const [hypotheticalVerdict, setHypotheticalVerdict] = useState<AgentVerdict | null>(null)
  const [isReplaying, setIsReplaying] = useState(false)

  useEffect(() => {
    setHypotheticalThreshold(entry.signal.threshold)
    setHypotheticalVerdict(null)
  }, [entry])

  async function handleReplay() {
    setIsReplaying(true)
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    setHypotheticalVerdict(computeHypotheticalVerdict(entry, hypotheticalThreshold))
    setIsReplaying(false)
  }

  return (
    <div className="flex flex-col gap-4 border-t border-[#1a1a1a] pt-6">
      <SectionHeader text="Replay Scenario" />

      <p className="text-xs leading-relaxed text-zinc-500">
        Adjust the policy threshold to see how the verdict would change. No
        transaction is sent — this is a hypothetical analysis only.
      </p>

      <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3">
        <span className="text-xs text-zinc-500">
          Actual signal at time of run
        </span>
        <span className="font-mono text-sm text-white">
          {entry.signal.outcome} = {Math.round(entry.signal.price * 100)}%
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-400">Hypothetical threshold</span>
          <span className="font-mono text-sm text-white">
            {hypotheticalThreshold}%
          </span>
        </div>
        <input
          className="w-full accent-white"
          max={99}
          min={1}
          onChange={(event) => {
            setHypotheticalThreshold(Number(event.target.value))
            setHypotheticalVerdict(null)
          }}
          type="range"
          value={hypotheticalThreshold}
        />
        <div className="flex justify-between text-[10px] text-zinc-700">
          <span>1%</span>
          <span>Original: {entry.signal.threshold}%</span>
          <span>99%</span>
        </div>
      </div>

      <MonoButton disabled={isReplaying} onClick={() => void handleReplay()} variant="primary">
        {isReplaying ? 'Computing...' : 'Run Replay'}
      </MonoButton>

      {hypotheticalVerdict ? (
        <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500">
            Hypothetical Verdict
          </span>

          <div className="flex items-center gap-3">
            <span className={`text-sm font-semibold ${
              hypotheticalVerdict.shouldAct ? 'text-white' : 'text-zinc-500'
            }`}>
              {hypotheticalVerdict.shouldAct ? 'Would Act' : 'Would Not Act'}
            </span>
            <span className="text-[10px] text-zinc-600">
              {Math.round(hypotheticalVerdict.confidence * 100)}% confidence
            </span>
          </div>

          <div className="h-1 w-full rounded-full bg-zinc-800">
            <div
              className="h-1 rounded-full bg-white transition-all"
              style={{ width: `${Math.round(hypotheticalVerdict.confidence * 100)}%` }}
            />
          </div>

          <p className="text-xs leading-relaxed text-zinc-400">
            {hypotheticalVerdict.reasoning}
          </p>

          {hypotheticalVerdict.shouldAct !== entry.agentVerdict.shouldAct ? (
            <div className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-400">
              This differs from the original verdict ({entry.agentVerdict.shouldAct ? 'Act' : 'No Act'}).
              Threshold choice changed the outcome.
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default ReplayPanel
