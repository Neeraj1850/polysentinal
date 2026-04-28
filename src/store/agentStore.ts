import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { AgentMessage, AgentRole, AgentRun, AgentStatus, AgentVerdict } from '../types/agent'
import type { SimulationResult } from '../types/execution'

interface AgentState {
  currentRun: AgentRun | null
  runs: AgentRun[]
  startRun: (run: AgentRun) => void
  appendMessage: (runId: string, message: AgentMessage) => void
  updateLastMessage: (runId: string, role: AgentRole, chunk: string) => void
  finalizeMessage: (runId: string, role: AgentRole) => void
  setAgentStatus: (runId: string, role: AgentRole, status: AgentStatus) => void
  setVerdict: (runId: string, verdict: AgentVerdict) => void
  setSimulation: (runId: string, simulation: SimulationResult) => void
  setResearchSummary: (runId: string, summary: string) => void
  setRunStatus: (runId: string, status: AgentRun['status']) => void
  abortRun: (runId: string) => void
  completeRun: (runId: string) => void
}

function syncRun(state: AgentState, runId: string, updater: (run: AgentRun) => void) {
  const current = state.currentRun?.id === runId ? state.currentRun : null
  const stored = state.runs.find((run) => run.id === runId)

  if (current) updater(current)
  if (stored && stored !== current) updater(stored)
}

const agentStore = create<AgentState>()(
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
        syncRun(state, runId, (run) => {
          run.messages.push(message)
        })
      }),
    updateLastMessage: (runId, role, chunk) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          const message = [...run.messages].reverse().find((item) => item.role === role && item.isStreaming)
          if (message) message.content += chunk
        })
      }),
    finalizeMessage: (runId, role) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          const message = [...run.messages].reverse().find((item) => item.role === role && item.isStreaming)
          if (message) message.isStreaming = false
        })
      }),
    setAgentStatus: (runId, role, status) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          run.agentStatuses[role] = status
        })
      }),
    setVerdict: (runId, verdict) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          run.verdict = verdict
        })
      }),
    setSimulation: (runId, simulation) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          run.simulation = simulation
        })
      }),
    setResearchSummary: (runId, summary) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          run.researchSummary = summary
        })
      }),
    setRunStatus: (runId, status) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          run.status = status
        })
      }),
    abortRun: (runId) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          run.status = 'aborted'
        })
      }),
    completeRun: (runId) =>
      set((state) => {
        syncRun(state, runId, (run) => {
          run.status = 'complete'
        })
      })
  }))
)

export const useAgentStore = agentStore

export default agentStore
