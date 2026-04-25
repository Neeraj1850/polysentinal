import type { AgentVerdict } from './agent'
import type { SimulationResult, TxReceipt } from './execution'

export interface AuditEntry {
  id: string
  runId: string
  policyId: string
  policyName: string
  timestamp: number
  signal: SignalSnapshot
  agentVerdict: AgentVerdict
  simulation?: SimulationResult
  txReceipt?: TxReceipt
  outcome: 'executed' | 'skipped' | 'aborted'
}

export interface AuditRun {
  id: string
  title: string
  outcome: AuditEntry['outcome']
  timestamp: number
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
