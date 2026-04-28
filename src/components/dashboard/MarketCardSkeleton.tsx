function MarketCardSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-3 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] p-5">
      <div className="h-4 w-3/4 rounded bg-zinc-800" />
      <div className="h-4 w-1/2 rounded bg-zinc-800" />
      <div className="flex gap-4">
        <div className="h-8 w-16 rounded bg-zinc-800" />
        <div className="h-8 w-12 rounded bg-zinc-800" />
      </div>
      <div className="h-16 rounded bg-zinc-800" />
      <div className="flex justify-between">
        <div className="h-3 w-20 rounded bg-zinc-800" />
        <div className="h-6 w-16 rounded bg-zinc-800" />
      </div>
    </div>
  )
}

export default MarketCardSkeleton
