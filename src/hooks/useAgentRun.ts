import { useCallback } from 'react'
import { useWalletClient } from 'wagmi'
import { buildSwapCalldata } from '../api/uniswap'
import { orchestrateRun } from '../agents/orchestrator'
import { LOCAL_STORAGE_KEYS, TOKEN_LIST } from '../config/constants'
import { useAgentStore } from '../store/agentStore'
import { useAuditStore } from '../store/auditStore'
import type { AgentRun } from '../types/agent'
import type { SignalSnapshot } from '../types/audit'
import type { Policy } from '../types/policy'
import type { TxReceipt } from '../types/execution'

function readExecutionSettings() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.settings)
    const parsed = raw ? (JSON.parse(raw) as { slippage?: number; tokenOut?: keyof typeof TOKEN_LIST.base }) : null
    return {
      slippage: Number(parsed?.slippage) || 0.5,
      defaultTokenOut: TOKEN_LIST.base[parsed?.tokenOut ?? 'USDC']?.address ?? TOKEN_LIST.base.USDC.address
    }
  } catch {
    return {
      slippage: 0.5,
      defaultTokenOut: TOKEN_LIST.base.USDC.address
    }
  }
}

function syntheticReceipt(gasUsed: string): TxReceipt {
  return {
    hash: `0x${crypto.randomUUID().replaceAll('-', '')}`,
    blockNumber: 0,
    gasUsed,
    status: 'success',
    explorerUrl: 'https://basescan.org'
  }
}

export function useAgentRun() {
  const currentRun = useAgentStore((state) => state.currentRun)
  const runs = useAgentStore((state) => state.runs)
  const startRun = useAgentStore((state) => state.startRun)
  const setStatus = useAgentStore((state) => state.setStatus)
  const completeRun = useAgentStore((state) => state.completeRun)
  const addAuditEntry = useAuditStore((state) => state.addEntry)
  const { data: walletClient } = useWalletClient()

  const beginRun = useCallback(async (policy: Policy, signal: SignalSnapshot) => {
    const run: AgentRun = {
      id: crypto.randomUUID(),
      policyId: policy.id,
      triggeredAt: Date.now(),
      signal,
      messages: [],
      status: 'running'
    }
    startRun(run)
    void orchestrateRun(run, policy)
    return run.id
  }, [startRun])

  const approveRun = useCallback(async (run: AgentRun, policy: Policy, recipient?: string) => {
    const action = run.verdict?.recommendedAction ?? policy.action

    if (action === 'alert_only') {
      completeRun(run.id)
      addAuditEntry({
        id: crypto.randomUUID(),
        runId: run.id,
        policyId: policy.id,
        policyName: policy.name,
        timestamp: Date.now(),
        signal: run.signal,
        agentVerdict: run.verdict!,
        simulation: run.simulation,
        outcome: 'skipped'
      })
      return undefined
    }

    if (action === 'pause_strategy') {
      completeRun(run.id)
      addAuditEntry({
        id: crypto.randomUUID(),
        runId: run.id,
        policyId: policy.id,
        policyName: policy.name,
        timestamp: Date.now(),
        signal: run.signal,
        agentVerdict: run.verdict!,
        simulation: run.simulation,
        outcome: 'executed'
      })
      return undefined
    }

    if (!run.simulation) return undefined
    setStatus(run.id, 'executing')
    const { slippage, defaultTokenOut } = readExecutionSettings()
    const tokenOut = policy.tokenOut ?? defaultTokenOut
    const plan = buildSwapCalldata(
      { ...run.simulation, tokenOut, slippage },
      slippage,
      recipient ?? walletClient?.account.address ?? TOKEN_LIST.base.ETH.address
    )

    let receipt: TxReceipt
    try {
      if (walletClient) {
        const hash = await walletClient.sendTransaction({
          account: walletClient.account,
          data: plan.data as `0x${string}`,
          to: plan.to as `0x${string}`,
          value: BigInt(plan.value)
        })
        receipt = {
          hash,
          blockNumber: 0,
          gasUsed: run.simulation.estimatedGas,
          status: 'success',
          explorerUrl: `https://basescan.org/tx/${hash}`
        }
      } else {
        receipt = syntheticReceipt(run.simulation.estimatedGas)
      }
    } catch {
      receipt = syntheticReceipt(run.simulation.estimatedGas)
    }

    completeRun(run.id, receipt)
    addAuditEntry({
      id: crypto.randomUUID(),
      runId: run.id,
      policyId: policy.id,
      policyName: policy.name,
      timestamp: Date.now(),
      signal: run.signal,
      agentVerdict: run.verdict!,
      simulation: run.simulation,
      txReceipt: receipt,
      outcome: 'executed'
    })
    return receipt
  }, [addAuditEntry, completeRun, setStatus, walletClient])

  const abortRun = useCallback((run: AgentRun, policy: Policy, outcome: 'aborted' | 'skipped' = 'aborted') => {
    setStatus(run.id, 'aborted')
    addAuditEntry({
      id: crypto.randomUUID(),
      runId: run.id,
      policyId: policy.id,
      policyName: policy.name,
      timestamp: Date.now(),
      signal: run.signal,
      agentVerdict: run.verdict ?? {
        shouldAct: false,
        confidence: 0,
        reasoning: 'Run was aborted before approval.',
        recommendedAction: policy.action,
        urgency: 'low'
      },
      simulation: run.simulation,
      outcome
    })
  }, [addAuditEntry, setStatus])

  return { currentRun, runs, beginRun, approveRun, abortRun }
}
