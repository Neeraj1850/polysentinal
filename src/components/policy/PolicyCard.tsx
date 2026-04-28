import usePolicyStore from '../../store/policyStore'
import type { Policy } from '../../types/policy'
import { formatRelativeTime } from '../../utils/format'
import StatusPill from '../shared/StatusPill'

interface PolicyCardProps {
  policy: Policy
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onTogglePause: (id: string) => void
}

const ACTION_LABELS: Record<Policy['action'], string> = {
  swap_to_stable: 'Swap to Stable',
  reduce_exposure: 'Reduce Exposure',
  alert_only: 'Alert Only',
  pause_strategy: 'Pause Strategy'
}

function PolicyCard({ policy, onEdit, onDelete, onTogglePause }: PolicyCardProps) {
  usePolicyStore((state) => state.policies.length)
  const statusText = policy.status === 'active' ? 'Active' : policy.status === 'paused' ? 'Paused' : 'Triggered'
  const statusVariant = policy.status === 'paused' ? 'muted' : 'active'
  const summary = [
    `If ${policy.marketTitle} ${policy.outcome} ${policy.triggerDirection} ${policy.threshold}%`,
    `→ ${ACTION_LABELS[policy.action]}`,
    policy.amountPercent ? `${policy.amountPercent}%` : '',
    policy.tokenIn ?? '',
    policy.tokenOut && policy.action === 'swap_to_stable' ? `→ ${policy.tokenOut}` : ''
  ]
    .filter(Boolean)
    .join(' ')
    .trim()

  function handleDelete() {
    if (window.confirm('Delete this policy?')) {
      onDelete(policy.id)
    }
  }

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] p-5 transition-colors hover:border-zinc-700">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-white">{policy.name}</h3>
          <p className="mt-0.5 line-clamp-1 text-xs italic text-zinc-500">{policy.naturalLanguage}</p>
        </div>
        <StatusPill text={statusText} variant={statusVariant} />
      </div>

      <p className="rounded-lg bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-400">{summary}</p>

      {policy.tokenIn || policy.tokenOut ? (
        <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
          {policy.tokenIn ? <span className="font-mono">In: {policy.tokenIn}</span> : null}
          {policy.tokenOut ? <span className="font-mono">Out: {policy.tokenOut}</span> : null}
          {policy.amountPercent ? <span className="font-mono">Amount: {policy.amountPercent}%</span> : null}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-zinc-600">Created {formatRelativeTime(policy.createdAt)}</p>
        <div className="flex gap-2">
          <button
            className="cursor-pointer rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-white"
            onClick={() => onEdit(policy.id)}
            type="button"
          >
            Edit
          </button>
          <button
            className="cursor-pointer rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-white"
            onClick={() => onTogglePause(policy.id)}
            type="button"
          >
            {policy.status === 'paused' ? 'Resume' : 'Pause'}
          </button>
          <button
            className="cursor-pointer rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-white"
            onClick={handleDelete}
            type="button"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  )
}

export default PolicyCard
