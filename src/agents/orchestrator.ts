import type { AgentRun, AgentVerdict, SignalSnapshot } from '../types/agent'
import type { SimulationResult } from '../types/execution'
import type { Policy } from '../types/policy'
import type { PolymarketEvent } from '../types/market'
import { runResearchAgent } from './researchAgent'
import { runRiskAgent } from './riskAgent'
import { runExecutionAgent } from './executionAgent'
import useAgentStore from '../store/agentStore'
import usePolicyStore from '../store/policyStore'
import useMarketStore from '../store/marketStore'
import { getQuoteForWalletPercent } from '../api/uniswap'

async function getConnectedWalletAddress(): Promise<string> {
  const provider = (window as unknown as {
    ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> }
  }).ethereum
  if (!provider) throw new Error('Wallet provider not found')

  const accounts = await provider.request({ method: 'eth_accounts' })
  if (!Array.isArray(accounts) || typeof accounts[0] !== 'string') {
    throw new Error('Connect a wallet before running an execution policy')
  }
  return accounts[0]
}

export async function startAgentRun(
  policyId: string,
  runId: string
): Promise<void> {
  const policy: Policy | undefined = usePolicyStore.getState().policies.find((item) => item.id === policyId)
  if (!policy) throw new Error(`Policy not found: ${policyId}`)

  const markets: PolymarketEvent[] = useMarketStore.getState().watchedMarkets
  const market = markets.find((item) => item.id === policy.marketId)
  if (!market) throw new Error(`Market not found: ${policy.marketId}`)

  const yesOutcome = market.outcomes.find((outcome) => outcome.title === policy.outcome)
  const priceHistory = useMarketStore.getState().priceHistory
  const history = priceHistory[yesOutcome?.id ?? ''] ?? []

  const delta = history.length >= 2
    ? Math.round((history[history.length - 1].price - history[0].price) * 1000) / 10
    : 0

  const signal: SignalSnapshot = {
    marketId: market.id,
    marketTitle: market.title,
    outcome: policy.outcome,
    price: yesOutcome?.price ?? 0,
    threshold: policy.threshold,
    direction: policy.triggerDirection,
    delta24h: delta
  }

  const run: AgentRun = {
    id: runId,
    policyId,
    triggeredAt: Date.now(),
    signal,
    messages: [],
    status: 'running',
    agentStatuses: {
      research: 'idle',
      risk: 'idle',
      execution: 'idle'
    }
  }

  useAgentStore.getState().startRun(run)

  try {
    const marketContext = `
      Market: ${market.title}
      Volume 24h: $${(market.volume24h / 1_000_000).toFixed(1)}M
      Liquidity: $${(market.liquidity / 1_000_000).toFixed(1)}M
      Outcomes: ${market.outcomes.map((outcome) =>
        `${outcome.title} ${Math.round(outcome.price * 100)}%`
      ).join(', ')}
      Policy threshold: ${policy.threshold}% (${policy.triggerDirection})
    `.trim()

    const researchSummary = await runResearchAgent(run, marketContext)

    useAgentStore.getState().setRunStatus(runId, 'running')
    const verdict: AgentVerdict = await runRiskAgent(
      { ...run, researchSummary },
      researchSummary
    )

    if (policy.action === 'swap_to_stable' || policy.action === 'reduce_exposure') {
      useAgentStore.getState().setRunStatus(runId, 'simulating')
      const walletAddress = await getConnectedWalletAddress()
      const simulation: SimulationResult = await getQuoteForWalletPercent(
        policy.tokenIn ?? 'ETH',
        policy.tokenOut ?? 'USDC',
        policy.amountPercent ?? 50,
        walletAddress
      )
      useAgentStore.getState().setSimulation(runId, simulation)

      await runExecutionAgent(
        { ...run, verdict, simulation },
        verdict,
        simulation
      )
    }

    useAgentStore.getState().setRunStatus(runId, 'awaiting_approval')
  } catch (err) {
    console.error('Orchestrator error:', err)
    useAgentStore.getState().setRunStatus(runId, 'aborted')
  }
}
