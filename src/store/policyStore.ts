import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { Policy, PolicyStatus } from '../types/policy'

interface PolicyState {
  policies: Policy[]
  addPolicy: (policy: Policy) => void
  updatePolicy: (id: string, updates: Partial<Policy>) => void
  deletePolicy: (id: string) => void
  setPolicyStatus: (id: string, status: PolicyStatus) => void
  setLastEvaluated: (id: string, ts: number) => void
  setLastTriggered: (id: string, ts: number) => void
}

const policyStore = create<PolicyState>()(
  persist(
    immer((set) => ({
      policies: [],
      addPolicy: (policy) =>
        set((state) => {
          state.policies.push(policy)
        }),
      updatePolicy: (id, updates) =>
        set((state) => {
          const policy = state.policies.find((item) => item.id === id)
          if (policy) Object.assign(policy, updates)
        }),
      deletePolicy: (id) =>
        set((state) => {
          state.policies = state.policies.filter((policy) => policy.id !== id)
        }),
      setPolicyStatus: (id, status) =>
        set((state) => {
          const policy = state.policies.find((item) => item.id === id)
          if (policy) policy.status = status
        }),
      setLastEvaluated: (id, ts) =>
        set((state) => {
          const policy = state.policies.find((item) => item.id === id)
          if (policy) policy.lastEvaluatedAt = ts
        }),
      setLastTriggered: (id, ts) =>
        set((state) => {
          const policy = state.policies.find((item) => item.id === id)
          if (!policy) return
          policy.lastTriggeredAt = ts
          policy.status = 'triggered'
        })
    })),
    {
      name: 'ps_policies',
      storage: createJSONStorage(() => localStorage)
    }
  )
)

export const usePolicyStore = policyStore

export const getPoliciesByMarket = (marketId: string) =>
  policyStore.getState().policies.filter((policy) => policy.marketId === marketId)

export default policyStore
