import type { ReactNode } from 'react'

interface SectionHeaderProps {
  text?: string
  title?: string
  muted?: boolean
  description?: string
  action?: ReactNode
}

function SectionHeader({ text, title, muted = false, description, action }: SectionHeaderProps) {
  const label = text ?? title ?? ''

  if (description || action) {
    return (
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold tracking-tight text-white">{label}</h2>
          {description ? <p className="mt-1 text-sm text-zinc-400">{description}</p> : null}
        </div>
        {action}
      </div>
    )
  }

  return (
    <h2 className={`text-xs font-semibold uppercase tracking-widest ${muted ? 'text-zinc-600' : 'text-zinc-500'}`}>
      {label}
    </h2>
  )
}

export default SectionHeader
