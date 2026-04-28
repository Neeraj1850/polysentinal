function LoadingDots() {
  return (
    <span aria-label="Loading" className="inline-flex items-center gap-1">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className="h-1 w-1 animate-pulse rounded-full bg-zinc-500"
          style={{ animationDelay: `${index * 150}ms` }}
        />
      ))}
    </span>
  )
}

export default LoadingDots
