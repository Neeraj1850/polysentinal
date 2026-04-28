import type { AgentRole, AgentStatus } from '../../types/agent'
import LoadingDots from '../shared/LoadingDots'

interface AgentStatusBarProps {
  role: AgentRole
  status: AgentStatus
  label: string
}

const STATUS_COPY: Record<AgentStatus, string> = {
  idle: '',
  thinking: 'Analyzing...',
  done: 'Complete',
  error: 'Error'
}

function AgentStatusBar({ status, label }: AgentStatusBarProps) {
  return (
    <div className="mb-3 flex items-center justify-between border-b border-[#1a1a1a] pb-3">
      <span className="text-xs font-semibold uppercase tracking-widest text-zinc-300">
        {label}
      </span>
      <div className="flex items-center gap-2">
        {status === 'thinking' ? <LoadingDots /> : null}
        <span className="text-[10px] text-zinc-500">
          {STATUS_COPY[status]}
        </span>
        {status === 'done' ? (
          <span className="text-[10px] text-white/50">✓</span>
        ) : null}
      </div>
    </div>
  )
}

export default AgentStatusBar
