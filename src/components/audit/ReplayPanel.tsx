import { useMemo, useState } from 'react'
import type { AuditEntry } from '../../types/audit'

interface ReplayPanelProps {
  entry?: AuditEntry
}

function ReplayPanel({ entry }: ReplayPanelProps) {
  const [threshold, setThreshold] = useState(entry?.signal.threshold ?? 70)
  const verdict = useMemo(() => {
    if (!entry) return 'No replay selected.'
    const shouldAct = entry.signal.direction === 'above'
      ? entry.signal.price * 100 >= threshold
      : entry.signal.price * 100 <= threshold
    return shouldAct ? 'Hypothetical verdict: act.' : 'Hypothetical verdict: wait.'
  }, [entry, threshold])

  if (!entry) return null

  return (
    <div className="panel">
      <h3 className="font-semibold tracking-tight text-white">Replay this scenario</h3>
      <p className="mt-2 text-sm text-zinc-400">{verdict}</p>
      <input
        aria-label="Replay threshold"
        className="mt-4 w-full accent-white"
        max={100}
        min={0}
        onChange={(event) => setThreshold(Number(event.target.value))}
        type="range"
        value={threshold}
      />
      <p className="mt-2 font-mono text-xs text-zinc-500">What if threshold was {threshold}%?</p>
    </div>
  )
}

export default ReplayPanel
