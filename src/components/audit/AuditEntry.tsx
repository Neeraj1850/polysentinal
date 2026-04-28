import type { AuditEntry } from '../../types/audit'
import { formatRelativeTime } from '../../utils/format'

interface AuditEntryRowProps {
  entry: AuditEntry
  isSelected: boolean
  onClick: () => void
}

const OUTCOME_CONFIG = {
  executed: {
    label: 'Executed',
    style: 'bg-white/10 text-white border-white/20'
  },
  skipped: {
    label: 'Skipped',
    style: 'bg-zinc-900 text-zinc-400 border-zinc-700'
  },
  aborted: {
    label: 'Aborted',
    style: 'bg-zinc-900 text-zinc-500 border-zinc-700'
  }
} as const

function AuditEntryRow({ entry, isSelected, onClick }: AuditEntryRowProps) {
  return (
    <div
      className={`flex cursor-pointer items-center justify-between border-b border-[#1a1a1a] px-4 py-3 transition-colors last:border-b-0 ${
        isSelected ? 'bg-white/5' : 'hover:bg-zinc-900/50'
      }`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onClick()
      }}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pr-3">
        <span className="truncate text-sm font-medium text-white">
          {entry.policyName}
        </span>
        <span className="text-[10px] text-zinc-600">
          {formatRelativeTime(entry.timestamp)}
        </span>
      </div>

      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${OUTCOME_CONFIG[entry.outcome].style}`}>
        {OUTCOME_CONFIG[entry.outcome].label}
      </span>
    </div>
  )
}

export default AuditEntryRow
