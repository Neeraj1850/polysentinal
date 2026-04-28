export type ActionType =
  | 'swap_to_stable'
  | 'reduce_exposure'
  | 'alert_only'
  | 'pause_strategy'

export type PolicyStatus = 'active' | 'paused' | 'triggered'
export type TriggerDirection = 'above' | 'below'

export interface Policy {
  id: string
  name: string
  naturalLanguage: string
  marketId: string
  marketTitle: string
  outcome: 'Yes' | 'No'
  triggerDirection: TriggerDirection
  threshold: number
  action: ActionType
  tokenIn?: string
  tokenOut?: string
  amountPercent?: number
  status: PolicyStatus
  createdAt: number
  lastEvaluatedAt?: number
  lastTriggeredAt?: number
}

export interface ParsedPolicyDraft {
  marketKeywords: string
  outcome: 'Yes' | 'No'
  triggerDirection: TriggerDirection
  threshold: number
  action: ActionType
  tokenIn?: string
  tokenOut?: string
  amountPercent?: number
  confidence: number
  notes?: string
}
