import { ANTHROPIC_MODEL, ANTHROPIC_URL, LOCAL_STORAGE_KEYS } from '../config/constants'
import type { AgentVerdict } from '../types/agent'
import type { SimulationResult } from '../types/execution'
import { executionAgentPrompt } from '../utils/prompt'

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

export async function runExecutionAgent(
  verdict: AgentVerdict,
  simulation: SimulationResult,
  onSegment: (segment: string) => void
): Promise<string> {
  const fallback = `Simulated swap: ${simulation.amountIn} → ${simulation.expectedAmountOut}. Price impact ${simulation.priceImpact.toFixed(2)}%. Safe to proceed.`
  try {
    const prompt = executionAgentPrompt(verdict, simulation)
    return await streamText(prompt, onSegment)
  } catch {
    onSegment(fallback)
    return fallback
  }
}
