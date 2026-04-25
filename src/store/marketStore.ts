import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { PolymarketEvent, PricePoint } from '../types/market'

interface MarketState {
  watchedMarkets: PolymarketEvent[]
  priceHistory: Record<string, PricePoint[]>
  lastPolledAt: number
  addMarket: (market: PolymarketEvent) => void
  removeMarket: (marketId: string) => void
  updatePrices: (marketId: string, prices: Record<string, number>) => void
  updateHistory: (outcomeId: string, history: PricePoint[]) => void
  setWatchedMarkets: (markets: PolymarketEvent[]) => void
  setLastPolledAt: (timestamp: number) => void
}

export const useMarketStore = create<MarketState>()(
  immer((set) => ({
    watchedMarkets: [],
    priceHistory: {},
    lastPolledAt: 0,
    addMarket: (market) =>
      set((state) => {
        if (!state.watchedMarkets.some((item) => item.id === market.id)) {
          state.watchedMarkets.push(market)
        }
      }),
    removeMarket: (marketId) =>
      set((state) => {
        state.watchedMarkets = state.watchedMarkets.filter((market) => market.id !== marketId)
      }),
    updatePrices: (marketId, prices) =>
      set((state) => {
        const market = state.watchedMarkets.find((item) => item.id === marketId)
        if (!market) return
        market.outcomes = market.outcomes.map((outcome) => ({
          ...outcome,
          price: prices[outcome.id] ?? outcome.price
        }))
      }),
    updateHistory: (outcomeId, history) =>
      set((state) => {
        state.priceHistory[outcomeId] = history
      }),
    setWatchedMarkets: (markets) =>
      set((state) => {
        state.watchedMarkets = markets
      }),
    setLastPolledAt: (timestamp) =>
      set((state) => {
        state.lastPolledAt = timestamp
      })
  }))
)
