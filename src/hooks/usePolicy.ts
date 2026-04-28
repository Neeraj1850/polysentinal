import { useMemo } from 'react'
import { LOCAL_STORAGE_KEYS, TOKEN_LIST } from '../config/constants'
import { callLLM } from '../api/llm'
import { usePolicyStore } from '../store/policyStore'
import type { PolymarketEvent } from '../types/market'
import type { ActionType, Policy } from '../types/policy'
import { searchMarkets } from '../api/polymarket'
import { thresholdBreached } from '../utils/odds'

export interface ParsedPolicyDraft {
  marketKeywords: string
  outcome: string
  triggerDirection: 'above' | 'below'
  threshold: number
  action: ActionType
  tokenIn?: string
  tokenOut?: string
  amountPercent?: number
}

const baseTokens = Object.values(TOKEN_LIST.base)

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function resolveTokenAddress(value?: string): string | undefined {
  if (!value) return undefined
  const normalized = value.trim().toUpperCase()
  const bySymbol = baseTokens.find((token) => token.symbol === normalized)
  if (bySymbol) return bySymbol.address
  const byAddress = baseTokens.find((token) => token.address.toLowerCase() === value.trim().toLowerCase())
  return byAddress?.address ?? (value.startsWith('0x') ? value.trim() : undefined)
}

function readDefaultStableAddress(): string {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.settings)
    const parsed = raw ? (JSON.parse(raw) as { tokenOut?: keyof typeof TOKEN_LIST.base }) : null
    const symbol = parsed?.tokenOut ?? 'USDC'
    return TOKEN_LIST.base[symbol]?.address ?? TOKEN_LIST.base.USDC.address
  } catch {
    return TOKEN_LIST.base.USDC.address
  }
}

function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1]
  if (fenced) return fenced.trim()
  const inline = text.match(/\{[\s\S]*\}/)?.[0]
  return inline?.trim() ?? '{}'
}

function normalizeDraft(input: string, parsed: ParsedPolicyDraft): ParsedPolicyDraft {
  return {
    marketKeywords: parsed.marketKeywords?.trim() || input,
    outcome: parsed.outcome?.toLowerCase() === 'no' ? 'No' : 'Yes',
    triggerDirection: parsed.triggerDirection === 'below' ? 'below' : 'above',
    threshold: clamp(Number(parsed.threshold) || 75, 0, 100),
    action: parsed.action,
    tokenIn: resolveTokenAddress(parsed.tokenIn),
    tokenOut: resolveTokenAddress(parsed.tokenOut) ?? readDefaultStableAddress(),
    amountPercent: clamp(Number(parsed.amountPercent) || 30, 1, 100)
  }
}

async function parseWithClaude(input: string): Promise<ParsedPolicyDraft> {
  const key = localStorage.getItem('ps_openai_key')
  if (!key) throw new Error('OpenAI API key not set. Go to Settings.')
  const prompt = `Extract a structured risk policy from this natural language rule.
Return only JSON matching this schema: { marketKeywords, outcome,
triggerDirection, threshold, action, tokenIn, tokenOut, amountPercent }.
Rule: ${input}`

  const text = await callLLM(prompt)
  return normalizeDraft(input, JSON.parse(extractJson(text)) as ParsedPolicyDraft)
}

export function usePolicy() {
  const policies = usePolicyStore((state) => state.policies)
  const addPolicy = usePolicyStore((state) => state.addPolicy)
  const updatePolicy = usePolicyStore((state) => state.updatePolicy)
  const deletePolicy = usePolicyStore((state) => state.deletePolicy)
  const setPolicyStatus = usePolicyStore((state) => state.setPolicyStatus)

  async function parsePolicy(input: string) {
    const parsed = await parseWithClaude(input)
    const suggestions = await searchMarkets(parsed.marketKeywords || input)
    return { parsed, suggestions: suggestions.slice(0, 3) }
  }

  function savePolicy(input: Omit<Policy, 'id' | 'createdAt'>) {
    addPolicy({ ...input, id: `policy-${Date.now()}`, createdAt: Date.now() })
  }

  function evaluatePolicies(markets: PolymarketEvent[]) {
    return policies.flatMap((policy) => {
      const market = markets.find((item) => item.id === policy.marketId)
      const outcome = market?.outcomes.find((item) => item.title === policy.outcome)
      if (!market || !outcome || policy.status === 'paused') return []
      const breached = thresholdBreached(outcome.price, policy.triggerDirection, policy.threshold)
      updatePolicy(policy.id, { lastEvaluatedAt: Date.now(), status: breached ? 'triggered' : 'active' })
      return breached ? [{ policy, market, price: outcome.price }] : []
    })
  }

  const activePolicies = useMemo(
    () => policies.filter((policy) => policy.status === 'active' || policy.status === 'triggered'),
    [policies]
  )

  return {
    policies,
    activePolicies,
    parsePolicy,
    savePolicy,
    updatePolicy,
    deletePolicy,
    setPolicyStatus,
    evaluatePolicies
  }
}
