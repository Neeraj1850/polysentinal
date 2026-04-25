import { useMemo } from 'react'
import { ANTHROPIC_MODEL, ANTHROPIC_URL, LOCAL_STORAGE_KEYS, TOKEN_LIST } from '../config/constants'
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

function fallbackParse(input: string): ParsedPolicyDraft {
  const lower = input.toLowerCase()
  const threshold = Number(lower.match(/(\d{1,3})%/)?.[1] ?? '75')
  return normalizeDraft(input, {
    marketKeywords: lower.includes('fed') ? 'Fed cut' : lower.includes('btc') ? 'BTC 100k' : input,
    outcome: 'Yes',
    triggerDirection: lower.includes('below') ? 'below' : 'above',
    threshold,
    action: lower.includes('pause')
      ? 'pause_strategy'
      : lower.includes('alert')
        ? 'alert_only'
      : lower.includes('reduce')
          ? 'reduce_exposure'
          : 'swap_to_stable',
    tokenIn: lower.includes('eth') ? 'ETH' : undefined,
    tokenOut: lower.includes('usdt') ? 'USDT' : lower.includes('dai') ? 'DAI' : lower.includes('usdc') ? 'USDC' : undefined,
    amountPercent: Number(lower.match(/(\d{1,3})%\s+(?:of|my)/)?.[1] ?? '30')
  })
}

async function parseWithClaude(input: string): Promise<ParsedPolicyDraft> {
  const key = localStorage.getItem(LOCAL_STORAGE_KEYS.anthropic) || import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!key) return fallbackParse(input)
  const prompt = `Extract a structured risk policy from this natural language rule.
Return only JSON matching this schema: { marketKeywords, outcome,
triggerDirection, threshold, action, tokenIn, tokenOut, amountPercent }.
Rule: ${input}`

  try {
    const response = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: 300,
        messages: [{ role: 'user', content: prompt }]
      })
    })
    const data = (await response.json()) as { content?: Array<{ text?: string }> }
    const text = data.content?.[0]?.text ?? '{}'
    return normalizeDraft(input, JSON.parse(extractJson(text)) as ParsedPolicyDraft)
  } catch {
    return fallbackParse(input)
  }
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
    addPolicy({ ...input, id: crypto.randomUUID(), createdAt: Date.now() })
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
