import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AuditTimeline from '../components/audit/AuditTimeline'
import ReplayPanel from '../components/audit/ReplayPanel'
import StatusPill from '../components/shared/StatusPill'
import { useAgentRun } from '../hooks/useAgentRun'
import { useAuditLog } from '../hooks/useAuditLog'

function Audit() {
  const navigate = useNavigate()
  const { runId } = useParams()
  const [filter, setFilter] = useState<'all' | 'executed' | 'skipped' | 'aborted'>('all')
  const { entries } = useAuditLog()
  const { runs } = useAgentRun()

  const filtered = useMemo(() => {
    if (filter === 'all') return entries
    return entries.filter((entry) => entry.outcome === filter)
  }, [entries, filter])

  const selected = filtered.find((entry) => entry.runId === runId) ?? filtered[0]
  const run = runs.find((item) => item.id === selected?.runId)

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <aside className="panel flex flex-col gap-4">
        <div className="flex gap-2">
          {(['all', 'executed', 'skipped', 'aborted'] as const).map((tab) => (
            <button
              key={tab}
              className={`rounded-xl px-3 py-2 text-sm ${filter === tab ? 'bg-white text-black' : 'bg-black text-zinc-400'}`}
              onClick={() => setFilter(tab)}
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>
        {filtered.map((entry) => (
          <button
            key={entry.id}
            className="rounded-xl border border-zinc-800 bg-black p-4 text-left"
            onClick={() => navigate(`/audit/${entry.runId}`)}
            type="button"
          >
            <p className="font-medium text-white">{entry.policyName}</p>
            <p className="mt-1 text-sm text-zinc-500">{new Date(entry.timestamp).toLocaleString()}</p>
            <div className="mt-3">
              <StatusPill label={entry.outcome} variant={entry.outcome === 'executed' ? 'active' : 'warning'} />
            </div>
          </button>
        ))}
      </aside>

      <section className="flex flex-col gap-6">
        <div className="panel">
          <h2 className="font-semibold tracking-tight text-white">{selected?.policyName ?? 'No audit entries yet'}</h2>
        </div>
        <AuditTimeline entry={selected} run={run} />
        <ReplayPanel entry={selected} />
      </section>
    </div>
  )
}

export default Audit
