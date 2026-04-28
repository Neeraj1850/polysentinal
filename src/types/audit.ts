import { AgentVerdict, SignalSnapshot } from './agent'
import { SimulationResult, TxReceipt } from './execution'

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
