import type { ActionType } from './policy'
import type { SimulationResult } from './execution'
import type { SignalSnapshot } from './audit'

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

export interface AgentRun {
  id: string
  policyId: string
  triggeredAt: number
  signal: SignalSnapshot
  messages: AgentMessage[]
  verdict?: AgentVerdict
  simulation?: SimulationResult
  status: 'running' | 'simulating' | 'awaiting_approval' | 'executing' | 'complete' | 'aborted'
}
