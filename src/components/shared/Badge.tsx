interface BadgeProps {
  label: string
}

function Badge({ label }: BadgeProps) {
  return (
    <span className="inline-flex rounded-full border border-zinc-800 bg-zinc-950 px-2 py-1 font-mono text-[11px] uppercase tracking-wide text-zinc-300">
      {label}
    </span>
  )
}

export default Badge
