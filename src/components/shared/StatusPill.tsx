interface StatusPillProps {
  label: string
  variant?: 'active' | 'warning' | 'muted'
}

function StatusPill({ label, variant = 'muted' }: StatusPillProps) {
  const classes =
    variant === 'active'
      ? 'border border-white/20 bg-white/10 text-white'
      : variant === 'warning'
        ? 'border border-zinc-600 bg-zinc-800 text-zinc-300'
        : 'border border-zinc-800 bg-zinc-950 text-zinc-400'

  return <span className={`inline-flex rounded-full px-3 py-1 text-xs ${classes}`}>{label}</span>
}

export default StatusPill
