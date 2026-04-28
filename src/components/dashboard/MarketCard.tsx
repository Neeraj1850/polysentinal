import { memo } from 'react'
import marketStore from '../../store/marketStore'
import type { PolymarketEvent } from '../../types/market'
import { formatUSD } from '../../utils/format'
import { delta24h, formatDelta, priceToPercent } from '../../utils/odds'
import OddsSparkline from './OddsSparkline'

interface MarketCardProps {
  market: PolymarketEvent
  isWatched: boolean
  onWatch: (id: string) => void
  onUnwatch: (id: string) => void
  policyAttached?: boolean
}

function MarketCardComponent({
  market,
  isWatched,
  onWatch,
  onUnwatch,
  policyAttached = false
}: MarketCardProps) {
  const priceHistory = marketStore((state) => state.priceHistory)
  const yesOutcome =
    market.outcomes.find((outcome) => outcome.title === 'Yes' || outcome.title === 'YES') ??
    market.outcomes[0]
  const noOutcome =
    market.outcomes.find((outcome) => outcome.title === 'No' || outcome.title === 'NO') ??
    market.outcomes[1]
  const yesHistory = priceHistory[yesOutcome?.id ?? ''] ?? yesOutcome?.priceHistory ?? []
  const delta = delta24h(yesHistory)
  const endDate = market.endDate
    ? new Date(market.endDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : '—'

  return (
    <article className="flex cursor-default flex-col gap-3 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] p-5 transition-colors hover:border-zinc-700">
      <div className="flex items-start justify-between gap-4">
        <h3 className="line-clamp-2 overflow-hidden text-sm font-medium text-zinc-100">
          {market.title}
        </h3>
        {policyAttached ? (
          <span className="whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] text-white">
            Policy Active
          </span>
        ) : null}
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">Yes</p>
          <p className="font-mono text-2xl font-semibold text-white">
            {yesOutcome ? priceToPercent(yesOutcome.price) : '—'}
          </p>
          <p className="mt-0.5 text-xs text-zinc-400">{formatDelta(delta)}</p>
        </div>

        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600">No</p>
          <p className="font-mono text-lg text-zinc-500">
            {noOutcome ? priceToPercent(noOutcome.price) : '—'}
          </p>
        </div>
      </div>

      <OddsSparkline height={64} history={yesHistory} />

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-zinc-600">Vol {formatUSD(market.volume24h)}</p>
        <button
          className="cursor-pointer rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-white"
          onClick={() => (isWatched ? onUnwatch(market.id) : onWatch(market.id))}
          type="button"
        >
          {isWatched ? 'Watching' : 'Watch'}
        </button>
      </div>

      <div className="font-mono text-[10px] text-zinc-700">Ends {endDate}</div>
    </article>
  )
}

const MarketCard = memo(MarketCardComponent)

export default MarketCard
