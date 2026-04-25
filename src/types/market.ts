export interface PolymarketEvent {
  id: string
  slug: string
  title: string
  description: string
  endDate: string
  outcomes: Outcome[]
  volume24h: number
  liquidity: number
}

export interface Outcome {
  id: string
  title: string
  price: number
  priceHistory: PricePoint[]
}

export interface PricePoint {
  timestamp: number
  price: number
}
