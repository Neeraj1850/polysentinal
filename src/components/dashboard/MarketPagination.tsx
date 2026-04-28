interface MarketPaginationProps {
  page: number
  totalPages: number
  onPrev: () => void
  onNext: () => void
  onGoTo: (page: number) => void
  isLoading: boolean
}

function buildPageNumbers(current: number, total: number): (number | '...')[] {
  const pages = new Set<number>()
  pages.add(1)
  pages.add(total)
  pages.add(current)
  if (current - 1 >= 1) pages.add(current - 1)
  if (current + 1 <= total) pages.add(current + 1)

  const sorted = Array.from(pages).sort((a, b) => a - b)
  const result: (number | '...')[] = []

  for (let index = 0; index < sorted.length; index += 1) {
    if (index > 0 && sorted[index] - sorted[index - 1] > 1) {
      result.push('...')
    }
    result.push(sorted[index])
  }

  return result
}

function MarketPagination({
  page,
  totalPages,
  onPrev,
  onNext,
  onGoTo,
  isLoading
}: MarketPaginationProps) {
  return (
    <div className="flex items-center justify-between border-t border-[#1a1a1a] pt-4">
      <button
        className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-400 transition-colors hover:border-zinc-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        disabled={page <= 1 || isLoading}
        onClick={onPrev}
        type="button"
      >
        ← Prev
      </button>

      <div className="flex items-center gap-1">
        {buildPageNumbers(page, totalPages).map((item, index) =>
          item === '...' ? (
            <span className="w-8 text-center text-sm text-zinc-600" key={`ellipsis-${index}`}>
              …
            </span>
          ) : (
            <button
              className={`h-8 w-8 rounded-lg text-sm transition-colors disabled:cursor-not-allowed ${
                item === page
                  ? 'bg-white font-semibold text-black'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
              disabled={isLoading}
              key={item}
              onClick={() => onGoTo(item)}
              type="button"
            >
              {item}
            </button>
          )
        )}
      </div>

      <button
        className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-400 transition-colors hover:border-zinc-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        disabled={page >= totalPages || isLoading}
        onClick={onNext}
        type="button"
      >
        Next →
      </button>
    </div>
  )
}

export default MarketPagination
