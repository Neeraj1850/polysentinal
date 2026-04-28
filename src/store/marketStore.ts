import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { MarketSort, PolymarketTag } from '../api/polymarket'
import type { PolymarketEvent, PricePoint } from '../types/market'

type UpdatePrices = {
  (markets: PolymarketEvent[]): void
  (marketId: string, prices: Record<string, number>): void
}

interface MarketState {
  watchedMarkets: PolymarketEvent[]
  priceHistory: Record<string, PricePoint[]>
  lastPolledAt: number | null
  isPolling: boolean
  breachedPolicyIds: string[]
  browseMarkets: PolymarketEvent[]
  browsePage: number
  browseTotalPages: number
  browseTagId: number | null
  availableTags: PolymarketTag[]
  browseSort: MarketSort
  browseAscending: boolean
  isBrowseLoading: boolean
  isTagsLoading: boolean
  browseError: string | null
  addMarket: (market: PolymarketEvent) => void
  removeMarket: (id: string) => void
  updatePrices: UpdatePrices
  updateHistory: (tokenId: string, points: PricePoint[]) => void
  setPolling: (val: boolean) => void
  addBreachedPolicy: (policyId: string) => void
  removeBreachedPolicy: (policyId: string) => void
  setWatchedMarkets: (markets: PolymarketEvent[]) => void
  setLastPolledAt: (timestamp: number) => void
  setBrowseMarkets: (markets: PolymarketEvent[], totalPages: number) => void
  setBrowsePage: (page: number) => void
  setBrowseTagId: (tagId: number | null) => void
  setAvailableTags: (tags: PolymarketTag[]) => void
  setBrowseSort: (sort: MarketSort) => void
  setBrowseAscending: (asc: boolean) => void
  setIsBrowseLoading: (val: boolean) => void
  setIsTagsLoading: (val: boolean) => void
  setBrowseError: (error: string | null) => void
}

export const useMarketStore = create<MarketState>()(
  persist(
    immer((set) => ({
      watchedMarkets: [],
      priceHistory: {},
      lastPolledAt: null,
      isPolling: false,
      breachedPolicyIds: [],
      browseMarkets: [],
      browsePage: 1,
      browseTotalPages: 1,
      browseTagId: null,
      availableTags: [],
      browseSort: 'volume_24hr',
      browseAscending: false,
      isBrowseLoading: false,
      isTagsLoading: false,
      browseError: null,
      addMarket: (market) =>
        set((state) => {
          if (!state.watchedMarkets.some((item) => item.id === market.id)) {
            state.watchedMarkets.push(market)
          }
        }),
      removeMarket: (id) =>
        set((state) => {
          state.watchedMarkets = state.watchedMarkets.filter((market) => market.id !== id)
        }),
      updatePrices: ((marketsOrId: PolymarketEvent[] | string, prices?: Record<string, number>) =>
        set((state) => {
          if (Array.isArray(marketsOrId)) {
            state.watchedMarkets = marketsOrId
            state.lastPolledAt = Date.now()
            return
          }

          const market = state.watchedMarkets.find((item) => item.id === marketsOrId)
          if (!market || !prices) return
          market.outcomes = market.outcomes.map((outcome) => ({
            ...outcome,
            price: prices[outcome.id] ?? outcome.price
          }))
          state.lastPolledAt = Date.now()
        })) as UpdatePrices,
      updateHistory: (tokenId, points) =>
        set((state) => {
          state.priceHistory[tokenId] = points
        }),
      setPolling: (val) =>
        set((state) => {
          state.isPolling = val
        }),
      addBreachedPolicy: (policyId) =>
        set((state) => {
          if (!state.breachedPolicyIds.includes(policyId)) {
            state.breachedPolicyIds.push(policyId)
          }
        }),
      removeBreachedPolicy: (policyId) =>
        set((state) => {
          state.breachedPolicyIds = state.breachedPolicyIds.filter((id) => id !== policyId)
        }),
      setWatchedMarkets: (markets) =>
        set((state) => {
          state.watchedMarkets = markets
        }),
      setLastPolledAt: (timestamp) =>
        set((state) => {
          state.lastPolledAt = timestamp
        }),
      setBrowseMarkets: (markets, totalPages) =>
        set((state) => {
          state.browseMarkets = markets
          state.browseTotalPages = Math.max(1, totalPages)
        }),
      setBrowsePage: (page) =>
        set((state) => {
          state.browsePage = Math.max(1, page)
        }),
      setBrowseTagId: (tagId) =>
        set((state) => {
          state.browseTagId = tagId
        }),
      setAvailableTags: (tags) =>
        set((state) => {
          state.availableTags = tags
        }),
      setBrowseSort: (sort) =>
        set((state) => {
          state.browseSort = sort
        }),
      setBrowseAscending: (asc) =>
        set((state) => {
          state.browseAscending = asc
        }),
      setIsBrowseLoading: (val) =>
        set((state) => {
          state.isBrowseLoading = val
        }),
      setIsTagsLoading: (val) =>
        set((state) => {
          state.isTagsLoading = val
        }),
      setBrowseError: (error) =>
        set((state) => {
          state.browseError = error
        })
    })),
    {
      name: 'ps_market_watchlist',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        watchedMarkets: state.watchedMarkets,
        priceHistory: state.priceHistory,
        lastPolledAt: state.lastPolledAt,
        breachedPolicyIds: state.breachedPolicyIds
      })
    }
  )
)

export default useMarketStore
