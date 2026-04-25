import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchWatchlistMarkets, searchMarkets } from '../api/polymarket'
import { useMarketStore } from '../store/marketStore'
import type { PolymarketEvent } from '../types/market'

export function useMarkets() {
  const [search, setSearch] = useState('')
  const watchedMarkets = useMarketStore((state) => state.watchedMarkets)
  const addMarket = useMarketStore((state) => state.addMarket)
  const removeMarket = useMarketStore((state) => state.removeMarket)
  const setWatchedMarkets = useMarketStore((state) => state.setWatchedMarkets)
  const setLastPolledAt = useMarketStore((state) => state.setLastPolledAt)
  const updatePrices = useMarketStore((state) => state.updatePrices)

  const watchlistQuery = useQuery({
    queryKey: ['markets', 'watchlist'],
    queryFn: fetchWatchlistMarkets,
    refetchInterval: 30_000
  })

  const searchQuery = useQuery({
    queryKey: ['markets', 'search', search],
    queryFn: () => searchMarkets(search),
    enabled: search.trim().length > 1
  })

  useEffect(() => {
    if (!watchlistQuery.data) return
    setWatchedMarkets(watchlistQuery.data)
    setLastPolledAt(Date.now())
  }, [setLastPolledAt, setWatchedMarkets, watchlistQuery.data])

  const searchResults = useMemo<PolymarketEvent[]>(() => {
    if (search.trim().length < 2) return []
    return searchQuery.data ?? []
  }, [search, searchQuery.data])

  function toggleWatch(market: PolymarketEvent) {
    const isWatched = watchedMarkets.some((item) => item.id === market.id)
    if (isWatched) removeMarket(market.id)
    else addMarket(market)
  }

  function simulateTrigger(marketId: string, probability: number) {
    const market = watchedMarkets.find((item) => item.id === marketId)
    const yesOutcome = market?.outcomes.find((outcome) => outcome.title === 'Yes')
    const noOutcome = market?.outcomes.find((outcome) => outcome.title === 'No')
    if (!yesOutcome || !noOutcome) return
    updatePrices(marketId, { [yesOutcome.id]: probability, [noOutcome.id]: 1 - probability })
  }

  return {
    watchedMarkets,
    search,
    setSearch,
    searchResults,
    isLoading: watchlistQuery.isPending,
    isSearching: searchQuery.isFetching,
    toggleWatch,
    simulateTrigger,
    refetchWatchlist: watchlistQuery.refetch
  }
}
