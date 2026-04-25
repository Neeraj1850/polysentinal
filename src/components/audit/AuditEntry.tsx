import type { ReactNode } from 'react'

interface AuditEntryProps {
  title: string
  subtitle: string
  children?: ReactNode
}

function AuditEntry({ title, subtitle, children }: AuditEntryProps) {
  return (
    <article className="relative pl-6">
      <span className="absolute left-0 top-2 h-2.5 w-2.5 rounded-full bg-white" />
      <div className="rounded-xl border border-zinc-800 bg-black p-4">
        <p className="font-semibold tracking-tight text-white">{title}</p>
        <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
        {children ? <div className="mt-3 text-sm text-zinc-300">{children}</div> : null}
      </div>
    </article>
  )
}

export default AuditEntry
