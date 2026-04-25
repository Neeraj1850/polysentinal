import type { AgentRun } from '../../types/agent'
import LoadingDots from '../shared/LoadingDots'

interface AgentStatusBarProps {
  run: AgentRun
}

function AgentStatusBar({ run }: AgentStatusBarProps) {
  const statuses = [
    { label: 'Research', active: run.messages.some((message) => message.role === 'research') },
    { label: 'Risk', active: run.messages.some((message) => message.role === 'risk') },
    { label: 'Execution', active: run.messages.some((message) => message.role === 'execution') }
  ]

  return (
    <div className="panel flex flex-wrap items-center gap-3">
      {statuses.map((status) => (
        <div key={status.label} className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-black px-3 py-2">
          <span className="text-sm text-white">{status.label}</span>
          {status.active && run.status !== 'complete' ? <LoadingDots /> : null}
        </div>
      ))}
    </div>
  )
}

export default AgentStatusBar
