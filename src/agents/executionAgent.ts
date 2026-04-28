import type { AgentRun, AgentVerdict } from '../types/agent'
import type { SimulationResult } from '../types/execution'
import { buildExecutionAgentPrompt } from '../utils/prompt'
import useAgentStore from '../store/agentStore'
import { streamLLM } from '../api/llm'

export async function runExecutionAgent(
  run: AgentRun,
  verdict: AgentVerdict,
  simulation: SimulationResult
): Promise<boolean> {
  const {
    appendMessage,
    updateLastMessage,
    finalizeMessage,
    setAgentStatus
  } = useAgentStore.getState()
  const runId = run.id

  setAgentStatus(runId, 'execution', 'thinking')

  appendMessage(runId, {
    id: `msg-execution-${Date.now()}`,
    role: 'execution',
    content: '',
    timestamp: Date.now(),
    isStreaming: true
  })

  const prompt = buildExecutionAgentPrompt(verdict, simulation)
  const fullText = await streamLLM(
    prompt,
    (chunk) => {
      updateLastMessage(runId, 'execution', chunk)
    }
  )

  finalizeMessage(runId, 'execution')
  const approved = fullText.includes('EXECUTION APPROVED')
  setAgentStatus(runId, 'execution', 'done')
  return approved
}
