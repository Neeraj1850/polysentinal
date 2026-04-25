import { subHours } from 'date-fns'
import { POLYMARKET_CLOB_URL, POLYMARKET_GAMMA_URL, PRESEEDED_QUERIES } from '../config/constants'
import type { PolymarketEvent, PricePoint } from '../types/market'

interface GammaMarket {
  id?: string
  question?: string
  slug?: string
  description?: string
  endDate?: string
  volume24hr?: number | string
  liquidityNum?: number | string
  outcomes?: string
  outcomePrices?: string
  clobTokenIds?: string
}

interface OrderBookResponse {
  bids?: Array<{ price: string }>
  asks?: Array<{ price: string }>
  last_trade_price?: string
}

interface PriceHistoryResponse {
  history?: Array<{ t: number; p: number }>
}

const mockMarkets: PolymarketEvent[] = PRESEEDED_QUERIES.map((title, index) => {
  const yesBase = index === 0 ? 0.72 : 0.64
  return {
    id: `mock-${index + 1}`,
    slug: title.toLowerCase().replaceAll(' ', '-'),
    title,
    description: 'Fallback market used when live Polymarket endpoints are unavailable.',
    endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 120).toISOString(),
    volume24h: index === 0 ? 3200000 : 5100000,
    liquidity: index === 0 ? 12000000 : 19500000,
    outcomes: [
      { id: `mock-${index + 1}-yes`, title: 'Yes', price: yesBase, priceHistory: buildHistory(yesBase) },
      { id: `mock-${index + 1}-no`, title: 'No', price: 1 - yesBase, priceHistory: buildHistory(1 - yesBase) }
    ]
  }
})

function buildHistory(base: number): PricePoint[] {
  return Array.from({ length: 24 }, (_, offset) => ({
    timestamp: subHours(new Date(), 23 - offset).getTime(),
    price: Math.max(0.05, Math.min(0.95, base + Math.sin(offset / 4) * 0.03))
  }))
}

function parseStringArray(value?: string): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value) as unknown
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : []
  } catch {
    return []
  }
}

function midpoint(book: OrderBookResponse): number | null {
  const bid = Number(book.bids?.[0]?.price ?? 0)
  const ask = Number(book.asks?.[0]?.price ?? 0)
  if (bid > 0 && ask > 0) return (bid + ask) / 2
  const last = Number(book.last_trade_price ?? 0)
  return last > 0 ? last : null
}

function toEvent(market: GammaMarket): PolymarketEvent | null {
  if (!market.question) return null
  const outcomeTitles = parseStringArray(market.outcomes)
  const outcomePrices = parseStringArray(market.outcomePrices).map((item) => Number(item))
  const tokenIds = parseStringArray(market.clobTokenIds)

  return {
    id: String(market.id ?? market.slug ?? market.question),
    slug: market.slug ?? market.question.toLowerCase().replaceAll(' ', '-'),
    title: market.question,
    description: market.description ?? 'No description available.',
    endDate: market.endDate ?? new Date().toISOString(),
    volume24h: Number(market.volume24hr ?? 0),
    liquidity: Number(market.liquidityNum ?? 0),
    outcomes: outcomeTitles.map((title, index) => ({
      id: tokenIds[index] ?? `${market.id ?? market.slug}-${title.toLowerCase()}`,
      title,
      price: outcomePrices[index] ?? 0.5,
      priceHistory: buildHistory(outcomePrices[index] ?? 0.5)
    }))
  }
}

async function fetchJson<T>(input: string): Promise<T> {
  const response = await fetch(input)
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return (await response.json()) as T
}

async function fetchOrderBook(tokenId: string): Promise<OrderBookResponse> {
  try {
    return await fetchJson<OrderBookResponse>(`${POLYMARKET_CLOB_URL}/book?token_id=${tokenId}`)
  } catch {
    return await fetchJson<OrderBookResponse>(`${POLYMARKET_CLOB_URL}/orderbook/${tokenId}`)
  }
}

async function fetchHistory(tokenId: string): Promise<PricePoint[]> {
  const endTs = Math.floor(Date.now() / 1000)
  const startTs = endTs - 72 * 60 * 60
  const url = `${POLYMARKET_CLOB_URL}/prices-history?market=${tokenId}&startTs=${startTs}&endTs=${endTs}&interval=1h&fidelity=60`
  const response = await fetchJson<PriceHistoryResponse>(url)
  return (response.history ?? []).map((point) => ({
    timestamp: point.t * 1000,
    price: point.p
  }))
}

async function hydrateEvent(event: PolymarketEvent): Promise<PolymarketEvent> {
  const outcomes = await Promise.all(
    event.outcomes.map(async (outcome) => {
      try {
        const [book, history] = await Promise.all([fetchOrderBook(outcome.id), fetchHistory(outcome.id)])
        return {
          ...outcome,
          price: midpoint(book) ?? outcome.price,
          priceHistory: history.length > 0 ? history : outcome.priceHistory
        }
      } catch {
        return outcome
      }
    })
  )

  return { ...event, outcomes }
}

export async function searchMarkets(keyword: string): Promise<PolymarketEvent[]> {
  if (!keyword.trim()) return mockMarkets
  try {
    const url = `${POLYMARKET_GAMMA_URL}/markets?active=true&closed=false&limit=20&search=${encodeURIComponent(keyword)}`
    const markets = await fetchJson<GammaMarket[]>(url)
    const normalized = markets.map(toEvent).filter((event): event is PolymarketEvent => event !== null)
    return normalized.length > 0 ? Promise.all(normalized.slice(0, 6).map(hydrateEvent)) : mockMarkets
  } catch {
    return mockMarkets.filter((market) => market.title.toLowerCase().includes(keyword.toLowerCase()))
  }
}

export async function fetchWatchlistMarkets(): Promise<PolymarketEvent[]> {
  const results = await Promise.all(PRESEEDED_QUERIES.map((query) => searchMarkets(query)))
  const flattened = results.map((group, index) => group[0] ?? mockMarkets[index]).filter(Boolean)
  return Promise.all(flattened.map(hydrateEvent))
}

export function getMockMarkets(): PolymarketEvent[] {
  return mockMarkets
}
