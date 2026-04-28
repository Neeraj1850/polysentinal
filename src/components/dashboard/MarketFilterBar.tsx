import type { MarketSort, PolymarketTag } from '../../api/polymarket'

interface MarketFilterBarProps {
  availableTags: PolymarketTag[]
  activeTagId: number | null
  sort: MarketSort
  onTagChange: (tagId: number | null) => void
  onSortChange: (sort: MarketSort) => void
  isLoading: boolean
}

const SORT_OPTIONS: { value: MarketSort; label: string }[] = [
  { value: 'volume_24hr', label: 'Volume 24h' },
  { value: 'liquidity', label: 'Liquidity' },
  { value: 'end_date', label: 'Ending Soon' },
  { value: 'start_date', label: 'Newest' }
]

function MarketFilterBar({
  availableTags,
  activeTagId,
  sort,
  onTagChange,
  onSortChange,
  isLoading
}: MarketFilterBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="scrollbar-none -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
        <button
          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            activeTagId === null
              ? 'bg-white text-black'
              : 'border border-zinc-800 bg-transparent text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
          }`}
          disabled={isLoading}
          onClick={() => onTagChange(null)}
          type="button"
        >
          All
        </button>

        {availableTags.map((tag) => (
          <button
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              activeTagId === tag.id
                ? 'bg-white text-black'
                : 'border border-zinc-800 bg-transparent text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
            }`}
            disabled={isLoading}
            key={tag.id}
            onClick={() => onTagChange(tag.id)}
            type="button"
          >
            {tag.label}
          </button>
        ))}

        {availableTags.length === 0 ? (
          <>
            {[80, 64, 72, 60, 80].map((width, index) => (
              <div
                className="h-7 shrink-0 animate-pulse rounded-full bg-zinc-800"
                key={index}
                style={{ width: `${width}px` }}
              />
            ))}
          </>
        ) : null}
      </div>

      <div className="mt-1 flex items-center gap-2">
        <span className="shrink-0 text-[10px] uppercase tracking-widest text-zinc-600">Sort</span>
        <div className="flex items-center gap-1.5">
          {SORT_OPTIONS.map((opt) => (
            <button
              className={`rounded-lg px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                sort === opt.value
                  ? 'border border-zinc-600 bg-zinc-800 text-white'
                  : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
              }`}
              disabled={isLoading}
              key={opt.value}
              onClick={() => onSortChange(opt.value)}
              type="button"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MarketFilterBar
