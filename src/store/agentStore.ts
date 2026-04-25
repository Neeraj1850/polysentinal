import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { LOCAL_STORAGE_KEYS } from '../config/constants'
import type { AgentMessage, AgentRun, AgentVerdict } from '../types/agent'
import type { SimulationResult, TxReceipt } from '../types/execution'

interface AgentState {
  currentRun: AgentRun | null
  runs: AgentRun[]
  startRun: (run: AgentRun) => void
  appendMessage: (runId: string, message: AgentMessage) => void
  setVerdict: (runId: string, verdict: AgentVerdict) => void
  setSimulation: (runId: string, simulation: SimulationResult) => void
  setStatus: (runId: string, status: AgentRun['status']) => void
  completeRun: (runId: string, receipt?: TxReceipt) => void
}

export const useAgentStore = create<AgentState>()(
  persist(
    immer((set) => ({
      currentRun: null,
      runs: [],
      startRun: (run) =>
        set((state) => {
          state.currentRun = run
          state.runs = [run, ...state.runs.filter((item) => item.id !== run.id)]
        }),
      appendMessage: (runId, message) =>
        set((state) => {
          const run = state.runs.find((item) => item.id === runId)
          if (!run) return
          run.messages.push(message)
          if (state.currentRun?.id === runId) state.currentRun = { ...run }
        }),
      setVerdict: (runId, verdict) =>
        set((state) => {
          const run = state.runs.find((item) => item.id === runId)
          if (!run) return
          run.verdict = verdict
        }),
      setSimulation: (runId, simulation) =>
        set((state) => {
          const run = state.runs.find((item) => item.id === runId)
          if (!run) return
          run.simulation = simulation
        }),
      setStatus: (runId, status) =>
        set((state) => {
          const run = state.runs.find((item) => item.id === runId)
          if (!run) return
          run.status = status
          if (state.currentRun?.id === runId) state.currentRun = { ...run }
        }),
      completeRun: (runId) =>
        set((state) => {
          const run = state.runs.find((item) => item.id === runId)
          if (!run) return
          run.status = 'complete'
          state.currentRun = { ...run }
        })
    })),
    {
      name: LOCAL_STORAGE_KEYS.agentRuns,
      storage: createJSONStorage(() => localStorage)
    }
  )
)
