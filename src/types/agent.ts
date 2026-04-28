import { ActionType } from './policy'
import { SimulationResult } from './execution'

export type AgentRole = 'research' | 'risk' | 'execution'
export type AgentStatus = 'idle' | 'thinking' | 'done' | 'error'

export interface AgentMessage {
  id: string
  role: AgentRole
  content: string
  timestamp: number
  isStreaming?: boolean
}

export interface AgentVerdict {
  shouldAct: boolean
  confidence: number
  reasoning: string
  recommendedAction: ActionType
  urgency: 'low' | 'medium' | 'high'
}

export interface SignalSnapshot {
  marketId: string
  marketTitle: string
  outcome: string
  price: number
  threshold: number
  direction: 'above' | 'below'
  delta24h: number
}

export interface AgentRun {
  id: string
  policyId: string
  triggeredAt: number
  signal: SignalSnapshot
  messages: AgentMessage[]
  researchSummary?: string
  verdict?: AgentVerdict
  simulation?: SimulationResult
  status:
    | 'running'
    | 'simulating'
    | 'awaiting_approval'
    | 'executing'
    | 'complete'
    | 'aborted'
  agentStatuses: Record<AgentRole, AgentStatus>
}
