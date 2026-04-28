import type { AgentMessage as AgentMessageType } from '../../types/agent'
import { formatTimestamp } from '../../utils/format'
import LoadingDots from '../shared/LoadingDots'

interface AgentMessageProps {
  message: AgentMessageType
}

const ROLE_LABELS: Record<AgentMessageType['role'], string> = {
  research: 'RESEARCH',
  risk: 'RISK',
  execution: 'EXECUTION'
}

function AgentMessage({ message }: AgentMessageProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] font-semibold tracking-widest text-zinc-500">
        {ROLE_LABELS[message.role]}
      </span>
      <div className={`border-l-2 pl-3 text-sm leading-relaxed ${
        message.isStreaming
          ? 'border-white/30 text-zinc-300'
          : 'border-white/10 text-zinc-400'
      }`}>
        {message.content || <LoadingDots />}
        {message.isStreaming && message.content ? (
          <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-white/60 align-middle" />
        ) : null}
      </div>
      <span className="text-[10px] text-zinc-700">
        {formatTimestamp(message.timestamp)}
      </span>
    </div>
  )
}

export default AgentMessage
