import { useState } from 'react'
import type { ParsedPolicyDraft } from '../types/policy'
import { buildParsePolicyPrompt } from '../utils/prompt'
import { callLLM } from '../api/llm'

const ACTIONS = ['swap_to_stable', 'reduce_exposure', 'alert_only', 'pause_strategy']

export default function useParsePolicyClaude() {
  // useParsePolicy
  const [isParsing, setIsParsing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState<ParsedPolicyDraft | null>(null)

  async function parsePolicy(naturalLanguage: string): Promise<ParsedPolicyDraft | null> {
    setIsParsing(true)
    setError(null)

    const apiKey = localStorage.getItem('ps_openai_key')
    if (!apiKey) {
      setError('OpenAI API key not set. Go to Settings.')
      setIsParsing(false)
      return null
    }

    try {
      const prompt = buildParsePolicyPrompt(naturalLanguage)
      const text = await callLLM(prompt)
      const clean = text.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean) as ParsedPolicyDraft

      if (parsed.threshold < 0 || parsed.threshold > 100) throw new Error('Invalid threshold')
      if (!['Yes', 'No'].includes(parsed.outcome)) throw new Error('Invalid outcome')
      if (!['above', 'below'].includes(parsed.triggerDirection)) throw new Error('Invalid direction')
      if (!ACTIONS.includes(parsed.action)) throw new Error('Invalid action')

      setDraft(parsed)
      setIsParsing(false)
      return parsed
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Unknown error'
      setError(`Failed to parse policy: ${message}`)
      setIsParsing(false)
      return null
    }
  }

  return { isParsing, error, draft, parsePolicy, reset: () => setDraft(null) }
}
