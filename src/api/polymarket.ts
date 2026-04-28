import type { Outcome, PolymarketEvent, PricePoint } from '../types/market'

const GAMMA_BASE = '/api/polymarket-gamma'
const CLOB_BASE = '/api/polymarket-clob'
const PAGE_SIZE = 10

export type MarketSort = 'volume_24hr' | 'liquidity' | 'end_date' | 'start_date'

export interface FetchMarketsParams {
  page: number
  tagId: number | null
  sort: MarketSort
  ascending: boolean
}

export interface FetchMarketsResult {
  markets: PolymarketEvent[]
  total: number
  page: number
  totalPages: number
}

export interface PolymarketTag {
  id: number
  label: string
  slug: string
}

const FALLBACK_TAGS: PolymarketTag[] = [
  { id: 100381, label: 'Politics', slug: 'politics' },
  { id: 100382, label: 'Crypto', slug: 'crypto' },
  { id: 100383, label: 'Sports', slug: 'sports' },
  { id: 100384, label: 'Economics', slug: 'economics' },
  { id: 100385, label: 'Science', slug: 'science' },
  { id: 100386, label: 'Culture', slug: 'culture' },
  { id: 100387, label: 'World', slug: 'world' }
]

interface ClobToken {
  token_id?: string
  tokenId?: string
  outcome?: string
  price?: number | string
}

interface ClobMarket {
  condition_id?: string
  conditionId?: string
  question?: string
  description?: string
  end_date_iso?: string
  endDateIso?: string
  tokens?: ClobToken[]
  volume_num?: number | string
  volumeNum?: number | string
  liquidity_num?: number | string
  liquidityNum?: number | string
}

interface PriceHistoryResponse {
  history?: Array<{ t: number; p: number }>
}

interface MidpointResponse {
  mid?: number | string
  midpoint?: number | string
}

interface GammaMarket {
  id?: string | number
  conditionId?: string
  condition_id?: string
  questionID?: string | number
  question?: string
  slug?: string
  description?: string
  endDateIso?: string
  endDate?: string
  end_date_iso?: string
  volume24hr?: number | string
  volume24hrClob?: number | string
  volume24h?: number | string
  volumeNum?: number | string
  volume_num?: number | string
  liquidityNum?: number | string
  liquidityClob?: number | string
  liquidity_num?: number | string
  outcomes?: unknown
  outcomePrices?: unknown
  clobTokenIds?: unknown
  tokens?: ClobToken[]
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' }
  })
  if (!response.ok) throw new Error(`Polymarket request failed: ${response.status}`)
  return (await response.json()) as T
}

function numberValue(value: number | string | undefined, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function mapOutcome(token: ClobToken): Outcome {
  return {
    id: String(token.token_id ?? token.tokenId ?? token.outcome ?? 'unknown-outcome'),
    title: String(token.outcome ?? 'Outcome'),
    price: numberValue(token.price),
    priceHistory: []
  }
}

function mapMarket(item: ClobMarket): PolymarketEvent {
  const id = String(item.condition_id ?? item.conditionId ?? item.question ?? 'unknown-market')

  return {
    id,
    slug: id,
    title: String(item.question ?? 'Untitled market'),
    description: String(item.description ?? ''),
    endDate: String(item.end_date_iso ?? item.endDateIso ?? ''),
    volume24h: numberValue(item.volume_num ?? item.volumeNum),
    liquidity: numberValue(item.liquidity_num ?? item.liquidityNum),
    outcomes: (item.tokens ?? []).map(mapOutcome)
  }
}

function parseMaybeArray(value: unknown): string[] {
  if (!value) return []
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown
      return Array.isArray(parsed) ? parsed.map(String) : []
    } catch {
      return value.split(',').map((item) => item.trim()).filter(Boolean)
    }
  }
  return []
}

function responseArray(data: unknown, key: 'events' | 'markets'): unknown[] {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    if (Array.isArray(record[key])) return record[key]
    if (Array.isArray(record.data)) return record.data
  }
  return []
}

function uniqueMarkets(markets: PolymarketEvent[]): PolymarketEvent[] {
  const seen = new Set<string>()
  return markets.filter((market) => {
    if (seen.has(market.id)) return false
    seen.add(market.id)
    return true
  })
}

function isUsableMarket(market: PolymarketEvent): boolean {
  return market.id !== 'unknown-market' && market.title !== 'Untitled market' && market.outcomes.length > 0
}

function mapGammaMarket(item: GammaMarket): PolymarketEvent {
  const id = String(
    item.conditionId ??
      item.condition_id ??
      item.questionID ??
      item.id ??
      item.slug ??
      item.question ??
      'unknown-market'
  )
  const outcomeTitles = parseMaybeArray(item.outcomes)
  const outcomePrices = parseMaybeArray(item.outcomePrices)
  const tokenIds = parseMaybeArray(item.clobTokenIds)
  const tokenOutcomes = item.tokens?.map(mapOutcome) ?? []
  const outcomes = tokenOutcomes.length > 0
    ? tokenOutcomes
    : outcomeTitles.map((title, index) => ({
        id: tokenIds[index] ?? `${id}-${title.toLowerCase()}`,
        title,
        price: numberValue(outcomePrices[index]),
        priceHistory: []
      }))

  return {
    id,
    slug: String(item.slug ?? id),
    title: String(item.question ?? 'Untitled market'),
    description: String(item.description ?? ''),
    endDate: String(item.endDateIso ?? item.endDate ?? item.end_date_iso ?? ''),
    volume24h: numberValue(item.volume24hr ?? item.volume24hrClob ?? item.volume24h ?? item.volumeNum ?? item.volume_num),
    liquidity: numberValue(item.liquidityNum ?? item.liquidityClob ?? item.liquidity_num),
    outcomes
  }
}

function normalizeMarketList(data: unknown): ClobMarket[] {
  if (Array.isArray(data)) return data as ClobMarket[]
  if (data && typeof data === 'object' && Array.isArray((data as { data?: unknown }).data)) {
    return (data as { data: ClobMarket[] }).data
  }
  if (data && typeof data === 'object' && Array.isArray((data as { markets?: unknown }).markets)) {
    return (data as { markets: ClobMarket[] }).markets
  }
  return []
}

export async function fetchTags(): Promise<PolymarketTag[]> {
  try {
    const response = await fetch(`${GAMMA_BASE}/tags?limit=50`)
    if (!response.ok) throw new Error(`Gamma tags API error: ${response.status}`)

    const data = (await response.json()) as unknown[]
    const tags = data
      .map((item) => {
        const tag = item as Record<string, unknown>
        const label = String(tag.label ?? '').trim()
        const slug = String(tag.slug ?? '').trim()
        const id = Number(tag.id)

        if (!label || !Number.isFinite(id)) return null

        return {
          id,
          label,
          slug
        }
      })
      .filter((tag): tag is PolymarketTag => tag !== null)

    return tags.length > 0 ? tags : FALLBACK_TAGS
  } catch (error) {
    console.error('fetchTags failed:', error)
    return FALLBACK_TAGS
  }
}

export async function searchMarkets(keyword: string): Promise<PolymarketEvent[]> {
  const term = keyword.trim().toLowerCase()
  if (!term) return []

  try {
    const query = new URLSearchParams({
      limit: '50',
      active: 'true',
      closed: 'false',
      order: 'volume_24hr',
      ascending: 'false',
      search: term
    })
    const response = await fetch(`${GAMMA_BASE}/markets?${query.toString()}`, {
      headers: { Accept: 'application/json' }
    })
    if (!response.ok) throw new Error(`Search failed: ${response.status}`)

    const data = responseArray(await response.json(), 'markets')
    const markets = data
      .map((item) => {
        try {
          return mapGammaMarket(item as GammaMarket)
        } catch {
          return null
        }
      })
      .filter((market): market is PolymarketEvent => {
        if (!market) return false
        return market.title.toLowerCase().includes(term)
      })
      .slice(0, 5)

    return markets
  } catch (error) {
    console.error('Polymarket search failed', error)
    return []
  }
}

async function fetchMarketsEndpoint(query: URLSearchParams): Promise<PolymarketEvent[]> {
  const response = await fetch(`${GAMMA_BASE}/markets?${query.toString()}`, {
    headers: { Accept: 'application/json' }
  })
  if (!response.ok) throw new Error(`Gamma markets API error ${response.status}`)

  const data = responseArray(await response.json(), 'markets')
  return data
    .map((item) => {
      try {
        const market = item as Record<string, unknown>
        if (market.closed === true || market.active === false) return null
        return mapGammaMarket(item as GammaMarket)
      } catch {
        return null
      }
    })
    .filter((market): market is PolymarketEvent => market !== null && isUsableMarket(market))
}

export async function fetchMarkets(params: FetchMarketsParams): Promise<FetchMarketsResult> {
  const page = Math.max(1, params.page)
  const offset = (page - 1) * PAGE_SIZE
  const query = new URLSearchParams({
    limit: String(PAGE_SIZE),
    offset: String(offset),
    active: 'true',
    closed: 'false',
    order: params.sort,
    ascending: String(params.ascending)
  })
  if (params.tagId !== null) {
    query.append('tag_id', String(params.tagId))
  }
  const url = `${GAMMA_BASE}/events?${query.toString()}`

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' }
    })
    if (!response.ok) throw new Error(`Gamma API error ${response.status}`)

    const events = responseArray(await response.json(), 'events')
    const markets: PolymarketEvent[] = []

    for (const event of events) {
      const ev = event as Record<string, unknown>
      const rawMarkets = Array.isArray(ev.markets) ? ev.markets : []

      for (const rawMarket of rawMarkets) {
        try {
          const market = rawMarket as Record<string, unknown>
          if (market.closed === true || market.active === false) continue

          markets.push(mapGammaMarket(market as GammaMarket))
        } catch {
          // skip individual parse failures silently
        }
      }
    }

    let unique = uniqueMarkets(markets).filter(isUsableMarket)
    if (unique.length === 0) {
      unique = uniqueMarkets(await fetchMarketsEndpoint(query))
    }

    const sliced = unique.slice(0, PAGE_SIZE)
    const hasMore = events.length === PAGE_SIZE
    const totalPages = hasMore ? page + 1 : page

    return {
      markets: sliced,
      total: sliced.length,
      page,
      totalPages
    }
  } catch (error) {
    console.error('fetchMarkets failed:', error)
    throw error
  }
}

export async function getMarket(conditionId: string): Promise<PolymarketEvent> {
  try {
    const data = await fetchJson<ClobMarket>(`${CLOB_BASE}/markets/${conditionId}`)
    return mapMarket(data)
  } catch (error) {
    console.error('Polymarket market fetch failed', error)
    throw error
  }
}

export async function getPriceHistory(tokenId: string): Promise<PricePoint[]> {
  const endTs = Math.floor(Date.now() / 1000)
  const startTs = endTs - 72 * 3600
  const params = new URLSearchParams({
    market: tokenId,
    startTs: String(startTs),
    endTs: String(endTs),
    interval: '1h',
    fidelity: '60'
  })

  try {
    const data = await fetchJson<PriceHistoryResponse>(`${CLOB_BASE}/prices-history?${params.toString()}`)
    return (data.history ?? []).map((point) => ({
      timestamp: point.t * 1000,
      price: point.p
    }))
  } catch (error) {
    console.error('Polymarket price history failed', error)
    throw error
  }
}

export async function getCurrentPrice(tokenId: string): Promise<number> {
  try {
    const params = new URLSearchParams({ token_id: tokenId })
    const data = await fetchJson<MidpointResponse>(`${CLOB_BASE}/midpoint?${params.toString()}`)
    const midpoint = numberValue(data.mid ?? data.midpoint)
    if (midpoint > 0 && midpoint < 1) return midpoint
    throw new Error('Midpoint missing or invalid')
  } catch (error) {
    console.warn('Polymarket current price failed; using neutral 0.5 price', error)
    return 0.5
  }
}

export async function refreshMarketPrices(markets: PolymarketEvent[]): Promise<PolymarketEvent[]> {
  return Promise.all(
    markets.map(async (market) => ({
      ...market,
      outcomes: await Promise.all(
        market.outcomes.map(async (outcome) => {
          try {
            return { ...outcome, price: await getCurrentPrice(outcome.id) }
          } catch {
            return outcome
          }
        })
      )
    }))
  )
}
