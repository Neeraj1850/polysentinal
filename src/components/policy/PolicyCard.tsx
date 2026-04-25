import { useRef, useState } from 'react'
import MonoButton from '../shared/MonoButton'
import StatusPill from '../shared/StatusPill'
import { TOKEN_LIST } from '../../config/constants'
import type { Policy } from '../../types/policy'

interface PolicyCardProps {
  policy: Policy
  compact?: boolean
  onDelete?: (policyId: string) => void
  onRename?: (policyId: string, name: string) => void
  onToggleStatus?: (policy: Policy) => void
}

function PolicyCard({ policy, compact, onDelete, onRename, onToggleStatus }: PolicyCardProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(policy.name)
  const tokens = Object.values(TOKEN_LIST.base)
  const tokenLabel = (address?: string) =>
    tokens.find((token) => token.address.toLowerCase() === address?.toLowerCase())?.symbol ?? 'default'
  const actionSummary = policy.action === 'swap_to_stable'
    ? `Swap ${policy.amountPercent ?? 30}% ${tokenLabel(policy.tokenIn)} → ${tokenLabel(policy.tokenOut)}`
    : policy.action === 'reduce_exposure'
      ? `Reduce ${policy.amountPercent ?? 30}% exposure`
      : policy.action === 'pause_strategy'
        ? 'Pause the active strategy'
        : 'Send an alert only'
  const summary = `If ${policy.marketTitle} ${policy.outcome} ${policy.triggerDirection === 'above' ? '>' : '<'} ${policy.threshold}% → ${actionSummary}`

  return (
    <article className="panel flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <input
            aria-label="Policy name"
            className="bg-transparent font-semibold tracking-tight text-white"
            ref={inputRef}
            onBlur={() => onRename?.(policy.id, name)}
            onChange={(event) => setName(event.target.value)}
            value={name}
          />
          <p className="mt-1 italic text-zinc-500">{policy.naturalLanguage}</p>
          <p className="mt-2 text-sm text-zinc-300">{summary}</p>
        </div>
        <StatusPill
          label={policy.status}
          variant={policy.status === 'active' ? 'active' : policy.status === 'triggered' ? 'warning' : 'muted'}
        />
      </div>

      {compact ? null : (
        <div className="flex flex-wrap gap-2">
          <MonoButton aria-label="Edit policy" onClick={() => inputRef.current?.focus()} variant="ghost">Edit</MonoButton>
          <MonoButton aria-label="Pause or resume policy" onClick={() => onToggleStatus?.(policy)} variant="ghost">
            {policy.status === 'paused' ? 'Resume' : 'Pause'}
          </MonoButton>
          <MonoButton aria-label="Delete policy" onClick={() => onDelete?.(policy.id)} variant="ghost">
            Delete
          </MonoButton>
        </div>
      )}
    </article>
  )
}

export default PolicyCard
