import type { AgentVerdict, SignalSnapshot } from '../types/agent'
import type { SimulationResult } from '../types/execution'

export function buildParsePolicyPrompt(naturalLanguage: string): string {
  return `You are a DeFi risk policy parser. Extract a structured policy from
  the user's natural language rule. Return ONLY valid JSON with no
  markdown, no backticks, no explanation.

  Schema:
  {
    "marketKeywords": "short keyword string to search Polymarket",
    "outcome": "Yes" or "No",
    "triggerDirection": "above" or "below",
    "threshold": number between 0 and 100,
    "action": one of swap_to_stable | reduce_exposure | alert_only | pause_strategy,
    "tokenIn": "symbol or address if mentioned, else null",
    "tokenOut": "symbol or address if mentioned, else null",
    "amountPercent": number 1-100 if mentioned, else null,
    "confidence": number 0-1 indicating parse confidence,
    "notes": "brief explanation of your interpretation"
  }

  Rules:
  - If the user says "swap to USDC / USDT / stables", use action swap_to_stable
  - If the user says "reduce / cut / lower exposure", use action reduce_exposure
  - If the user says "alert / notify / warn me", use action alert_only
  - If the user says "pause / stop / halt", use action pause_strategy
  - Default outcome to "Yes" unless "No" is explicitly mentioned
  - Default amountPercent to 50 if a swap/reduce action but no amount given
  - Default tokenIn to "ETH" if not specified and action involves a token
  - Default tokenOut to "USDC" for swap_to_stable if not specified
  - Threshold must be a number. If user says "80%", threshold = 80.

  User rule: "${naturalLanguage}"`
}

export function buildResearchAgentPrompt(signal: SignalSnapshot, marketContext: string): string {
  return `You are a research agent at a crypto risk desk.
  A policy threshold has been breached on a prediction market.
  Your job: analyze the signal and provide clear, factual market context.

  Signal:
  - Market: ${signal.marketTitle}
  - Outcome monitored: ${signal.outcome}
  - Current probability: ${Math.round(signal.price * 100)}%
  - Policy threshold: ${signal.threshold}%
  - Direction breached: ${signal.direction}
  - 24h change: ${signal.delta24h > 0 ? '+' : ''}${signal.delta24h}pp

  Market context:
  ${marketContext}

  Instructions:
  1. Summarize why this signal matters in 2–3 sentences.
  2. Note any red flags or reasons this could be a false positive.
  3. Provide 1–2 sentences of relevant macro context if applicable.
  4. End with a one-line conclusion: "Signal strength: [weak/moderate/strong]."

  Be concise. No bullet points. Write in plain prose. Max 5 sentences total.`
}

export function buildRiskAgentPrompt(signal: SignalSnapshot, researchSummary: string): string {
  return `You are a risk assessment agent at a crypto risk desk.
  You receive a signal and a research summary, then decide whether to act.

  Signal:
  - Market: ${signal.marketTitle}
  - Outcome: ${signal.outcome} at ${Math.round(signal.price * 100)}%
  - Threshold: ${signal.threshold}% (${signal.direction})
  - 24h move: ${signal.delta24h > 0 ? '+' : ''}${signal.delta24h}pp

  Research summary:
  ${researchSummary}

  Your task: decide whether executing the policy action is justified NOW.

  Consider:
  - How far above/below threshold is the current price?
  - Is the move sustained or a spike?
  - Does the research flag any false-positive risk?
  - Is urgency low (monitor), medium (consider acting), or high (act now)?

  Respond ONLY with this JSON — no markdown, no explanation outside it:
  {
    "shouldAct": true or false,
    "confidence": number between 0 and 1,
    "reasoning": "2–3 sentence explanation",
    "recommendedAction": one of swap_to_stable|reduce_exposure|alert_only|pause_strategy,
    "urgency": "low" or "medium" or "high"
  }`
}

export function buildExecutionAgentPrompt(verdict: AgentVerdict, simulation: SimulationResult): string {
  return `You are an execution safety agent at a crypto risk desk.
  The risk agent has issued a verdict. You must verify the live quoted
  transaction route is safe before it is sent onchain.

  Risk verdict:
  - Should act: ${verdict.shouldAct}
  - Confidence: ${Math.round(verdict.confidence * 100)}%
  - Urgency: ${verdict.urgency}
  - Reasoning: ${verdict.reasoning}

  Live quoted transaction:
  - Swap: ${simulation.amountIn} ${simulation.tokenIn}
    → ${simulation.expectedAmountOut} ${simulation.tokenOut}
  - Price impact: ${simulation.priceImpact}%
  - Estimated gas: ${simulation.estimatedGas}
  - Slippage tolerance: ${simulation.slippage}%
  - Route: ${simulation.route.join(' → ')}

  Safety checks to perform:
  1. Price impact must be below 1%. If above, flag as unsafe.
  2. Slippage must be 0.1%–2%. Flag if outside this range.
  3. Route must have at least 1 hop. Flag if empty.
  4. If verdict confidence is below 0.6 and urgency is low, recommend waiting.

  Respond in plain prose, 2–3 sentences max.
  End with exactly one of these lines:
  "EXECUTION APPROVED" or "EXECUTION FLAGGED: [reason]"`
}

export const researchAgentPrompt = buildResearchAgentPrompt
export const riskAgentPrompt = buildRiskAgentPrompt
export const executionAgentPrompt = buildExecutionAgentPrompt
