export type ActionType = 'swap_to_stable' | 'reduce_exposure' | 'alert_only' | 'pause_strategy'

export interface Policy {
  id: string
  name: string
  naturalLanguage: string
  marketId: string
  marketTitle: string
  outcome: string
  triggerDirection: 'above' | 'below'
  threshold: number
  action: ActionType
  tokenIn?: string
  tokenOut?: string
  amountPercent?: number
  status: 'active' | 'paused' | 'triggered'
  createdAt: number
  lastEvaluatedAt?: number
}
