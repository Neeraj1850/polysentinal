import type { AgentRun, AgentVerdict } from '../types/agent'
import { buildRiskAgentPrompt } from '../utils/prompt'
import useAgentStore from '../store/agentStore'
import { streamLLM } from '../api/llm'

const URGENCIES = ['low', 'medium', 'high'] as const

async function streamRiskText(runId: string, prompt: string): Promise<string> {
  const {
    appendMessage,
    updateLastMessage,
    finalizeMessage
  } = useAgentStore.getState()
  appendMessage(runId, {
    id: `msg-risk-${Date.now()}`,
    role: 'risk',
    content: '',
    timestamp: Date.now(),
    isStreaming: true
  })

  const fullText = await streamLLM(
    prompt,
    (chunk) => {
      updateLastMessage(runId, 'risk', chunk)
    }
  )

  finalizeMessage(runId, 'risk')
  return fullText
}

function normalizeVerdict(verdict: AgentVerdict): AgentVerdict {
  return {
    ...verdict,
    shouldAct: typeof verdict.shouldAct === 'boolean' ? verdict.shouldAct : false,
    confidence: Math.min(1, Math.max(0, Number(verdict.confidence) || 0)),
    urgency: URGENCIES.includes(verdict.urgency) ? verdict.urgency : 'medium'
  }
}

export async function runRiskAgent(
  run: AgentRun,
  researchSummary: string
): Promise<AgentVerdict> {
  const { setAgentStatus, setVerdict } = useAgentStore.getState()
  const runId = run.id

  setAgentStatus(runId, 'risk', 'thinking')

  try {
    const prompt = buildRiskAgentPrompt(run.signal, researchSummary)
    const fullText = await streamRiskText(runId, prompt)

    setAgentStatus(runId, 'risk', 'thinking')

    const clean = fullText.replace(/```json|```/g, '').trim()
    const jsonMatch = clean.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Risk agent returned no JSON')

    const verdict = normalizeVerdict(JSON.parse(jsonMatch[0]) as AgentVerdict)
    setVerdict(runId, verdict)
    setAgentStatus(runId, 'risk', 'done')
    return verdict
  } catch (error) {
    setAgentStatus(runId, 'risk', 'error')
    throw error
  }
}
