import useBrowseMarkets from '../../hooks/useBrowseMarkets'
import useMarketStore from '../../store/marketStore'
import { usePolicyStore } from '../../store/policyStore'
import EmptyState from '../shared/EmptyState'
import SectionHeader from '../shared/SectionHeader'
import MarketCard from './MarketCard'
import MarketCardSkeleton from './MarketCardSkeleton'
import MarketFilterBar from './MarketFilterBar'
import MarketPagination from './MarketPagination'

function MarketBrowser() {
  const {
    markets,
    page,
    totalPages,
    tagId,
    availableTags,
    sort,
    error,
    isLoading,
    handleTagChange,
    handleSortChange,
    handleNextPage,
    handlePrevPage,
    handleGoToPage
  } = useBrowseMarkets()
  const watchedMarkets = useMarketStore((state) => state.watchedMarkets)
  const addMarket = useMarketStore((state) => state.addMarket)
  const removeMarket = useMarketStore((state) => state.removeMarket)
  const policies = usePolicyStore((state) => state.policies)

  function policyAttached(marketId: string): boolean {
    return policies.some((policy) => policy.marketId === marketId && policy.status === 'active')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <SectionHeader text="Markets" />
        <span className="font-mono text-[10px] text-zinc-600">
          Page {page} of {totalPages}
        </span>
      </div>

      <MarketFilterBar
        activeTagId={tagId}
        availableTags={availableTags}
        isLoading={isLoading}
        onSortChange={handleSortChange}
        onTagChange={handleTagChange}
        sort={sort}
      />

      <div className="border-t border-[#1a1a1a]" />

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 10 }).map((_, index) => (
            <MarketCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <EmptyState text={error} />
      ) : markets.length === 0 ? (
        <EmptyState text="No markets found for this filter." />
      ) : (
        <div className="flex flex-col gap-3">
          {markets.map((market) => (
            <MarketCard
              isWatched={watchedMarkets.some((item) => item.id === market.id)}
              key={market.id}
              market={market}
              onUnwatch={removeMarket}
              onWatch={() => addMarket(market)}
              policyAttached={policyAttached(market.id)}
            />
          ))}
        </div>
      )}

      {!isLoading && markets.length > 0 ? (
        <MarketPagination
          isLoading={isLoading}
          onGoTo={handleGoToPage}
          onNext={handleNextPage}
          onPrev={handlePrevPage}
          page={page}
          totalPages={totalPages}
        />
      ) : null}
    </div>
  )
}

export default MarketBrowser
