import { memo } from 'react'
import type { AgentMessage as AgentMessageType } from '../../types/agent'
import { formatDateTime } from '../../utils/format'

interface AgentMessageProps {
  message: AgentMessageType
}

function AgentMessageComponent({ message }: AgentMessageProps) {
  return (
    <article className="border-l-2 border-white/20 pl-3">
      <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">{message.role}</p>
      <p className="mt-1 text-sm text-white">{message.content}</p>
      <p className="mt-2 text-xs text-zinc-600">{formatDateTime(message.timestamp)}</p>
    </article>
  )
}

const AgentMessage = memo(AgentMessageComponent)

export default AgentMessage
