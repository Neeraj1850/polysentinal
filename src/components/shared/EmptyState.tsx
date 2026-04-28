interface EmptyStateProps {
  text?: string
  title?: string
  description?: string
}

function EmptyState({ text, title, description }: EmptyStateProps) {
  if (text) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-sm text-zinc-600">
        <span className="text-2xl">—</span>
        <p>{text}</p>
      </div>
    )
  }

  return (
    <div className="panel flex min-h-40 flex-col items-center justify-center gap-2 text-center">
      <h3 className="font-semibold tracking-tight text-white">{title}</h3>
      <p className="max-w-sm text-sm text-zinc-400">{description}</p>
    </div>
  )
}

export default EmptyState
