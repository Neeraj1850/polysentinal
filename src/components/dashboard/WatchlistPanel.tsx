import MarketCard from './MarketCard'
import EmptyState from '../shared/EmptyState'
import type { PolymarketEvent } from '../../types/market'

interface WatchlistPanelProps {
  markets: PolymarketEvent[]
  watchedIds: string[]
  policyCounts: Record<string, number>
  onToggleWatch: (market: PolymarketEvent) => void
}

function WatchlistPanel({
  markets,
  watchedIds,
  policyCounts,
  onToggleWatch
}: WatchlistPanelProps) {
  if (markets.length === 0) {
    return (
      <EmptyState
        description="Search Polymarket markets and add a few to start monitoring risk signals."
        title="No watchlist markets yet"
      />
    )
  }

  return (
    <div className="flex max-h-[calc(100vh-220px)] flex-col gap-4 overflow-y-auto pr-1">
      {markets.map((market) => (
        <MarketCard
          key={market.id}
          attachedPolicies={policyCounts[market.id] ?? 0}
          isWatched={watchedIds.includes(market.id)}
          market={market}
          onToggleWatch={onToggleWatch}
        />
      ))}
    </div>
  )
}

export default WatchlistPanel
