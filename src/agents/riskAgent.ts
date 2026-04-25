import { ANTHROPIC_MODEL, ANTHROPIC_URL, LOCAL_STORAGE_KEYS } from '../config/constants'
import type { AgentVerdict } from '../types/agent'
import type { SignalSnapshot } from '../types/audit'
import { riskAgentPrompt } from '../utils/prompt'

function buildFallbackVerdict(signal: SignalSnapshot): AgentVerdict {
  const distance = Math.abs(signal.price * 100 - signal.threshold)
  const shouldAct = signal.direction === 'above' ? signal.price * 100 >= signal.threshold : signal.price * 100 <= signal.threshold
  return {
    shouldAct,
    confidence: Math.min(0.98, 0.7 + distance / 100),
    reasoning: shouldAct
      ? 'The signal has cleared the configured threshold with enough distance to justify action.'
      : 'The market is still too close to the threshold, so waiting avoids a false positive.',
    recommendedAction: shouldAct ? 'swap_to_stable' : 'alert_only',
    urgency: distance > 6 ? 'high' : distance > 3 ? 'medium' : 'low'
  }
}

async function streamText(prompt: string, onSegment: (segment: string) => void): Promise<string> {
  const apiKey = localStorage.getItem(LOCAL_STORAGE_KEYS.anthropic) || import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('Anthropic API key unavailable')
  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      stream: true,
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }]
    })
  })
  if (!response.body) throw new Error('Streaming response missing body')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const chunk = decoder.decode(value, { stream: true })
    const lines = chunk.split('\n').filter((line) => line.startsWith('data: '))
    for (const line of lines) {
      const payload = JSON.parse(line.slice(6)) as { delta?: { text?: string } }
      const segment = payload.delta?.text?.trim()
      if (!segment) continue
      text += `${segment} `
      if (/[.!?]$/.test(segment)) onSegment(segment)
    }
  }

  return text.trim()
}

export async function runRiskAgent(
  signal: SignalSnapshot,
  researchSummary: string,
  onSegment: (segment: string) => void
): Promise<{ verdict: AgentVerdict; summary: string }> {
  const fallback = buildFallbackVerdict(signal)
  const fallbackSummary = `${fallback.shouldAct ? 'Act.' : 'Wait.'} Confidence ${Math.round(fallback.confidence * 100)}%. ${fallback.reasoning}`
  try {
    const prompt = riskAgentPrompt(signal, researchSummary)
    const summary = await streamText(prompt, onSegment)
    return { summary, verdict: fallback }
  } catch {
    onSegment(fallbackSummary)
    return { summary: fallbackSummary, verdict: fallback }
  }
}
