import type { AgentRun } from '../types/agent'
import { buildResearchAgentPrompt } from '../utils/prompt'
import useAgentStore from '../store/agentStore'
import { streamLLM } from '../api/llm'

export async function runResearchAgent(
  run: AgentRun,
  marketContext: string
): Promise<string> {
  const {
    appendMessage,
    updateLastMessage,
    finalizeMessage,
    setAgentStatus
  } = useAgentStore.getState()
  const runId = run.id
  const signal = run.signal

  setAgentStatus(runId, 'research', 'thinking')

  const prompt = buildResearchAgentPrompt(signal, marketContext)
  const msgId = `msg-research-${Date.now()}`

  appendMessage(runId, {
    id: msgId,
    role: 'research',
    content: '',
    timestamp: Date.now(),
    isStreaming: true
  })

  const fullText = await streamLLM(
    prompt,
    (chunk) => {
      updateLastMessage(runId, 'research', chunk)
    }
  )

  finalizeMessage(runId, 'research')
  setAgentStatus(runId, 'research', 'done')
  useAgentStore.getState().setResearchSummary(runId, fullText)

  return fullText
}
