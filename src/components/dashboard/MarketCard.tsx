import { memo } from 'react'
import MonoButton from '../shared/MonoButton'
import Badge from '../shared/Badge'
import OddsSparkline from './OddsSparkline'
import type { PolymarketEvent } from '../../types/market'
import { formatDeltaPoints, formatPercent } from '../../utils/format'

interface MarketCardProps {
  market: PolymarketEvent
  attachedPolicies: number
  isWatched: boolean
  onToggleWatch: (market: PolymarketEvent) => void
}

function MarketCardComponent({
  market,
  attachedPolicies,
  isWatched,
  onToggleWatch
}: MarketCardProps) {
  const yesOutcome = market.outcomes.find((outcome) => outcome.title === 'Yes') ?? market.outcomes[0]
  const delta = yesOutcome.priceHistory.length > 1
    ? (yesOutcome.price - yesOutcome.priceHistory[0].price) * 100
    : 0

  return (
    <article className="panel flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="line-clamp-1 font-semibold tracking-tight text-white">{market.title}</h3>
          <p className="mt-1 font-mono text-2xl text-white">{formatPercent(yesOutcome.price)}</p>
          <p className="text-xs text-zinc-500">{formatDeltaPoints(delta)}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {attachedPolicies > 0 ? <Badge label={`${attachedPolicies} policy`} /> : null}
          <MonoButton aria-label={isWatched ? 'Unwatch market' : 'Watch market'} onClick={() => onToggleWatch(market)} variant="ghost">
            {isWatched ? 'Unwatch' : 'Watch'}
          </MonoButton>
        </div>
      </div>
      <OddsSparkline data={yesOutcome.priceHistory} />
    </article>
  )
}

const MarketCard = memo(MarketCardComponent)

export default MarketCard
