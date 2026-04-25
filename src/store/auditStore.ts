import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { LOCAL_STORAGE_KEYS } from '../config/constants'
import type { AuditEntry } from '../types/audit'

interface AuditState {
  entries: AuditEntry[]
  addEntry: (entry: AuditEntry) => void
  getEntryByRunId: (runId: string) => AuditEntry | undefined
}

export const useAuditStore = create<AuditState>()(
  persist(
    immer((set, get) => ({
      entries: [],
      addEntry: (entry) =>
        set((state) => {
          state.entries = [entry, ...state.entries.filter((item) => item.id !== entry.id)]
        }),
      getEntryByRunId: (runId) => get().entries.find((entry) => entry.runId === runId)
    })),
    {
      name: LOCAL_STORAGE_KEYS.audit,
      storage: createJSONStorage(() => localStorage)
    }
  )
)
