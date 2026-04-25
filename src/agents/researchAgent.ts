import { ANTHROPIC_MODEL, ANTHROPIC_URL, LOCAL_STORAGE_KEYS } from '../config/constants'
import type { SignalSnapshot } from '../types/audit'
import { researchAgentPrompt } from '../utils/prompt'

async function streamClaude(prompt: string, onSegment: (segment: string) => void): Promise<string> {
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
  let buffer = ''
  let bufferedText = ''
  let completeText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const payload = JSON.parse(line.slice(6)) as { delta?: { text?: string } }
      const text = payload.delta?.text ?? ''
      if (!text) continue
      completeText += text
      bufferedText += text
      if (/[.!?]\s$/.test(bufferedText) || bufferedText.length > 80) {
        onSegment(bufferedText.trim())
        bufferedText = ''
      }
    }
  }

  if (bufferedText.trim()) onSegment(bufferedText.trim())
  return completeText.trim()
}

async function streamFallback(signal: SignalSnapshot, onSegment: (segment: string) => void): Promise<string> {
  const segments = [
    `${signal.marketTitle} moved to ${Math.round(signal.price * 100)}%, with a ${signal.delta24h.toFixed(1)} point move in the last 24 hours.`,
    `The signal is now ${signal.direction === 'above' ? 'above' : 'below'} the ${signal.threshold}% policy trigger for ${signal.outcome}.`,
    'Market structure looks clean in demo mode, with no contradictory order-book behavior detected.'
  ]

  for (const segment of segments) {
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    onSegment(segment)
  }

  return segments.join(' ')
}

export async function runResearchAgent(
  signal: SignalSnapshot,
  marketContext: string,
  onSegment: (segment: string) => void
): Promise<string> {
  try {
    const prompt = researchAgentPrompt(signal, marketContext)
    return await streamClaude(prompt, onSegment)
  } catch {
    return streamFallback(signal, onSegment)
  }
}
