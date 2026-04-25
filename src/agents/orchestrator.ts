import { runExecutionAgent } from './executionAgent'
import { runResearchAgent } from './researchAgent'
import { runRiskAgent } from './riskAgent'
import { getQuote } from '../api/uniswap'
import { TOKEN_LIST } from '../config/constants'
import { useAgentStore } from '../store/agentStore'
import type { AgentRun } from '../types/agent'
import type { Policy } from '../types/policy'

function append(role: 'research' | 'risk' | 'execution', runId: string, content: string) {
  useAgentStore.getState().appendMessage(runId, {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: Date.now()
  })
}

export async function orchestrateRun(run: AgentRun, policy: Policy): Promise<void> {
  const { setSimulation, setStatus, setVerdict } = useAgentStore.getState()
  const marketContext = `Policy ${policy.name} is monitoring ${run.signal.marketTitle} with a ${policy.threshold}% threshold.`

  const researchSummary = await runResearchAgent(run.signal, marketContext, (content) =>
    append('research', run.id, content)
  )

  const { summary, verdict } = await runRiskAgent(run.signal, researchSummary, (content) =>
    append('risk', run.id, content)
  )

  void summary
  setVerdict(run.id, {
    ...verdict,
    recommendedAction: policy.action
  })
  setStatus(run.id, 'simulating')

  const simulation = await getQuote(
    policy.tokenIn ?? TOKEN_LIST.base.ETH.address,
    policy.tokenOut ?? TOKEN_LIST.base.USDC.address,
    ((policy.amountPercent ?? 30) / 50).toFixed(1),
    8453
  )

  setSimulation(run.id, simulation)
  await runExecutionAgent({ ...verdict, recommendedAction: policy.action }, simulation, (content) =>
    append('execution', run.id, content)
  )
  setStatus(run.id, 'awaiting_approval')
}
