import useMarketStore from '../../store/marketStore'
import { usePolicyStore } from '../../store/policyStore'
import { formatRelativeTime } from '../../utils/format'
import EmptyState from '../shared/EmptyState'
import LoadingDots from '../shared/LoadingDots'
import SectionHeader from '../shared/SectionHeader'
import MarketCard from './MarketCard'

function WatchlistPanel() {
  const watchedMarkets = useMarketStore((state) => state.watchedMarkets)
  const addMarket = useMarketStore((state) => state.addMarket)
  const removeMarket = useMarketStore((state) => state.removeMarket)
  const isPolling = useMarketStore((state) => state.isPolling)
  const lastPolledAt = useMarketStore((state) => state.lastPolledAt)
  const policies = usePolicyStore((state) => state.policies)

  function policyAttached(marketId: string): boolean {
    return policies.some((policy) => policy.marketId === marketId && policy.status === 'active')
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <SectionHeader text="Watchlist" />
        <div className="flex items-center gap-2">
          {isPolling ? <LoadingDots /> : null}
          {lastPolledAt ? (
            <span className="text-[10px] text-zinc-700">{formatRelativeTime(lastPolledAt)}</span>
          ) : null}
        </div>
      </div>

      {watchedMarkets.length === 0 ? (
        <EmptyState text="Watch a market from the browser to track it here." />
      ) : (
        <div className="flex flex-col gap-3">
          {watchedMarkets.map((market) => (
            <MarketCard
              isWatched
              key={market.id}
              market={market}
              onUnwatch={removeMarket}
              onWatch={() => addMarket(market)}
              policyAttached={policyAttached(market.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default WatchlistPanel
