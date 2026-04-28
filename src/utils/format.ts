export function formatUSD(value: number): string {
  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value >= 1000 ? 0 : 2
  })
  const compactCurrency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 1
  })

  if (value >= 1_000_000) {
    return `${compactCurrency.format(value / 1_000_000).replace(/\.0$/, '')}M`
  }

  if (value >= 1_000) {
    return value >= 10_000
      ? `${compactCurrency.format(value / 1_000).replace(/\.0$/, '')}K`
      : currency.format(value)
  }

  return currency.format(value)
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function truncateAddress(address = '', start = 6, end = 4): string {
  if (!address) return 'Not connected'
  return `${address.slice(0, start)}...${address.slice(-end)}`
}

export function formatTimestamp(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(ts)
}

export function formatRelativeTime(ts: number): string {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  const minutes = Math.floor(diffSeconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'just now'
}

export function formatThreshold(value: number): string {
  return `${value.toFixed(0)}%`
}

export function formatDeltaPoints(value: number): string {
  const prefix = value > 0 ? '+' : ''
  return `${prefix}${value.toFixed(1)}pp`
}

export function formatDateTime(timestamp: number | string): string {
  return formatTimestamp(typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime())
}
