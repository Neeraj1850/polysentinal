import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AuditEntryRow from '../components/audit/AuditEntry'
import AuditTimeline from '../components/audit/AuditTimeline'
import ReplayPanel from '../components/audit/ReplayPanel'
import EmptyState from '../components/shared/EmptyState'
import SectionHeader from '../components/shared/SectionHeader'
import useAuditStore from '../store/auditStore'

type OutcomeFilter = 'all' | 'executed' | 'skipped' | 'aborted'

function Audit() {
  const entries = useAuditStore((state) => state.entries)
  const { runId: urlRunId } = useParams<{ runId?: string }>()
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState<string | null>(
    urlRunId
      ? entries.find((entry) => entry.runId === urlRunId)?.id ?? null
      : entries[0]?.id ?? null
  )
  const [filterOutcome, setFilterOutcome] = useState<OutcomeFilter>('all')

  useEffect(() => {
    if (urlRunId) {
      setSelectedId(entries.find((entry) => entry.runId === urlRunId)?.id ?? null)
    } else if (!selectedId && entries[0]) {
      setSelectedId(entries[0].id)
    }
  }, [entries, selectedId, urlRunId])

  const filteredEntries = useMemo(
    () => filterOutcome === 'all'
      ? entries
      : entries.filter((entry) => entry.outcome === filterOutcome),
    [entries, filterOutcome]
  )
  const selectedEntry = entries.find((entry) => entry.id === selectedId) ?? null

  return (
    <div className="flex h-[calc(100vh-56px)] gap-0">
      <div className="flex w-80 shrink-0 flex-col overflow-hidden border-r border-[#1a1a1a]">
        <div className="flex flex-col gap-3 border-b border-[#1a1a1a] px-4 pb-3 pt-5">
          <SectionHeader text="Audit Trail" />

          <div className="flex gap-1">
            {(['all', 'executed', 'skipped', 'aborted'] as const).map((filter) => (
              <button
                className={`rounded-lg px-2.5 py-1 text-[10px] font-medium capitalize transition-colors ${
                  filterOutcome === filter
                    ? 'bg-white text-black'
                    : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
                }`}
                key={filter}
                onClick={() => setFilterOutcome(filter)}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredEntries.length === 0 ? (
            <div className="px-4 py-8">
              <EmptyState text="No runs yet. Trigger a policy to see results." />
            </div>
          ) : (
            filteredEntries.map((entry) => (
              <AuditEntryRow
                entry={entry}
                isSelected={entry.id === selectedId}
                key={entry.id}
                onClick={() => {
                  setSelectedId(entry.id)
                  navigate(`/audit/${entry.runId}`, { replace: true })
                }}
              />
            ))
          )}
        </div>

        <div className="border-t border-[#1a1a1a] px-4 py-3">
          <span className="text-[10px] text-zinc-700">
            {filteredEntries.length} run{filteredEntries.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-0 overflow-y-auto p-6">
        {!selectedEntry ? (
          <div className="flex h-64 items-center justify-center">
            <EmptyState text="Select a run from the sidebar." />
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-base font-semibold text-white">
                  {selectedEntry.policyName}
                </h2>
                <span className="font-mono text-xs text-zinc-500">
                  Run ID: {selectedEntry.runId}
                </span>
              </div>
              <span className={`rounded-full border px-3 py-1 text-[10px] ${
                selectedEntry.outcome === 'executed'
                  ? 'border-white/20 bg-white/10 text-white'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-400'
              }`}>
                {selectedEntry.outcome.charAt(0).toUpperCase() + selectedEntry.outcome.slice(1)}
              </span>
            </div>

            <AuditTimeline entry={selectedEntry} />
            <ReplayPanel entry={selectedEntry} />
          </>
        )}
      </div>
    </div>
  )
}

export default Audit
