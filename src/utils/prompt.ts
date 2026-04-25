import type { SignalSnapshot } from '../types/audit'
import type { AgentVerdict } from '../types/agent'
import type { SimulationResult } from '../types/execution'

export function researchAgentPrompt(signal: SignalSnapshot, marketContext: string): string {
  return `You are a research agent at a crypto risk desk. A policy has been triggered.
Summarize the signal, provide relevant market context, and flag any anomalies.
Signal: ${JSON.stringify(signal)}. Market context: ${marketContext}.
Be concise. Output 3–5 sentences max.`
}

export function riskAgentPrompt(signal: SignalSnapshot, researchSummary: string): string {
  return `You are a risk agent. Based on this signal and research summary, decide
whether executing the policy action is justified right now.
Consider: signal strength, confidence, potential false positive.
Output: verdict (act/wait), confidence 0–100, reasoning (2–3 sentences),
urgency (low/medium/high). Be decisive.
Signal: ${JSON.stringify(signal)}
Research summary: ${researchSummary}`
}

export function executionAgentPrompt(
  verdict: AgentVerdict,
  simulation: SimulationResult
): string {
  return `You are an execution agent. The risk agent has recommended action.
Review the simulated transaction and confirm it is safe to proceed.
Check: price impact < 1%, route is valid, amounts are reasonable.
Output: approved/rejected + one sentence explanation.
Verdict: ${JSON.stringify(verdict)}
Simulation: ${JSON.stringify(simulation)}`
}
