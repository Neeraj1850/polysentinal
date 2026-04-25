import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { LOCAL_STORAGE_KEYS } from '../config/constants'
import type { Policy } from '../types/policy'

interface PolicyState {
  policies: Policy[]
  addPolicy: (policy: Policy) => void
  updatePolicy: (policyId: string, updates: Partial<Policy>) => void
  deletePolicy: (policyId: string) => void
  setPolicyStatus: (policyId: string, status: Policy['status']) => void
}

export const usePolicyStore = create<PolicyState>()(
  persist(
    immer((set) => ({
      policies: [],
      addPolicy: (policy) => set((state) => void state.policies.push(policy)),
      updatePolicy: (policyId, updates) =>
        set((state) => {
          const policy = state.policies.find((item) => item.id === policyId)
          if (policy) Object.assign(policy, updates)
        }),
      deletePolicy: (policyId) =>
        set((state) => {
          state.policies = state.policies.filter((policy) => policy.id !== policyId)
        }),
      setPolicyStatus: (policyId, status) =>
        set((state) => {
          const policy = state.policies.find((item) => item.id === policyId)
          if (policy) policy.status = status
        })
    })),
    {
      name: LOCAL_STORAGE_KEYS.policies,
      storage: createJSONStorage(() => localStorage)
    }
  )
)
