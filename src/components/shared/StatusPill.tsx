interface StatusPillProps {
  text?: string
  label?: string
  variant?: 'active' | 'muted' | 'warning'
}

function StatusPill({ text, label, variant = 'muted' }: StatusPillProps) {
  const classes =
    variant === 'active'
      ? 'bg-white/10 text-white border border-white/20'
      : 'bg-zinc-900 text-zinc-400 border border-zinc-700'

  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] ${classes}`}>
      {text ?? label}
    </span>
  )
}

export default StatusPill
