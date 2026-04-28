import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { AuditEntry } from '../types/audit'

interface AuditState {
  entries: AuditEntry[]
  addEntry: (entry: AuditEntry) => void
}

const auditStore = create<AuditState>()(
  persist(
    immer((set) => ({
      entries: [],
      addEntry: (entry) =>
        set((state) => {
          state.entries = [entry, ...state.entries.filter((item) => item.id !== entry.id)]
        })
    })),
    {
      name: 'ps_audit',
      storage: createJSONStorage(() => localStorage)
    }
  )
)

export const useAuditStore = auditStore

export const selectEntryByRunId = (runId: string) =>
  auditStore.getState().entries.find((entry) => entry.runId === runId)

export default auditStore
