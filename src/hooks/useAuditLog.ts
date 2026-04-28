import { useMemo } from 'react'
import { selectEntryByRunId, useAuditStore } from '../store/auditStore'

export function useAuditLog() {
  const entries = useAuditStore((state) => state.entries)
  const addEntry = useAuditStore((state) => state.addEntry)

  const recentEntries = useMemo(() => entries.slice(0, 3), [entries])

  return {
    entries,
    recentEntries,
    addEntry,
    getEntryByRunId: selectEntryByRunId
  }
}
