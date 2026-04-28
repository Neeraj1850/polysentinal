import { useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import useAgentStore from '../store/agentStore'
import useAuditStore from '../store/auditStore'
import usePolicyStore from '../store/policyStore'
import { startAgentRun } from '../agents/orchestrator'
import { buildSwapCalldata } from '../api/uniswap'
import type { AuditEntry } from '../types/audit'
import type { TxReceipt } from '../types/execution'

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
}

function getProvider(): EthereumProvider {
  const provider = (window as unknown as { ethereum?: EthereumProvider }).ethereum
  if (!provider) throw new Error('Wallet provider not found')
  return provider
}

async function getConnectedAccount(provider: EthereumProvider): Promise<string> {
  const accounts = await provider.request({ method: 'eth_requestAccounts' })
  if (!Array.isArray(accounts) || typeof accounts[0] !== 'string') {
    throw new Error('Please connect your wallet')
  }
  return accounts[0]
}

async function waitForReceipt(provider: EthereumProvider, hash: string): Promise<TxReceipt> {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const receipt = await provider.request({
      method: 'eth_getTransactionReceipt',
      params: [hash]
    }) as Record<string, string> | null

    if (receipt) {
      return {
        hash,
        blockNumber: Number(BigInt(receipt.blockNumber)),
        gasUsed: BigInt(receipt.gasUsed).toString(),
        status: receipt.status === '0x1' ? 'success' : 'reverted',
        explorerUrl: `https://basescan.org/tx/${hash}`
      }
    }

    await new Promise((resolve) => window.setTimeout(resolve, 2_000))
  }

  throw new Error('Timed out waiting for transaction receipt')
}

export default function useAgentRun(runId = '') {
  const { runId: routeRunId } = useParams<{ runId: string }>()
  const currentRun = useAgentStore((state) => state.currentRun)
  const runs = useAgentStore((state) => state.runs)
  const abortRun = useAgentStore((state) => state.abortRun)
  const completeRun = useAgentStore((state) => state.completeRun)
  const addEntry = useAuditStore((state) => state.addEntry)
  const policies = usePolicyStore((state) => state.policies)
  const navigate = useNavigate()
  const hasStarted = useRef(false)
  const resolvedRunId = runId || routeRunId || ''
  const run = runs.find((item) => item.id === resolvedRunId) ?? (currentRun?.id === resolvedRunId ? currentRun : null)

  useEffect(() => {
    if (!resolvedRunId || hasStarted.current) return
    hasStarted.current = true

    const existingRun = useAgentStore.getState().runs.find((run) => run.id === resolvedRunId)
    if (existingRun) return

    const policyId = sessionStorage.getItem(`ps_pending_policy_${resolvedRunId}`)
    if (!policyId) {
      navigate('/')
      return
    }

    startAgentRun(policyId, resolvedRunId).catch(console.error)
  }, [navigate, resolvedRunId])

  async function handleApprove() {
    const activeRun = useAgentStore.getState().runs.find((item) => item.id === resolvedRunId) ?? currentRun
    if (!activeRun?.verdict) return

    useAgentStore.getState().setRunStatus(resolvedRunId, 'executing')

    try {
      let txReceipt: TxReceipt | undefined

      if (activeRun.simulation) {
        const provider = getProvider()
        const account = await getConnectedAccount(provider)
        const txPlan = await buildSwapCalldata(activeRun.simulation, account)
        const hash = await provider.request({
          method: 'eth_sendTransaction',
          params: [{
            from: account,
            to: txPlan.to,
            data: txPlan.data,
            value: txPlan.value,
            chainId: `0x${txPlan.chainId.toString(16)}`
          }]
        })

        if (typeof hash !== 'string') throw new Error('Wallet did not return a transaction hash')
        txReceipt = await waitForReceipt(provider, hash)
      }

      completeRun(resolvedRunId)

      const policy = policies.find((item) => item.id === activeRun.policyId)
      const entry: AuditEntry = {
        id: `audit-${Date.now()}`,
        runId: resolvedRunId,
        policyId: activeRun.policyId,
        policyName: policy?.name ?? 'Unknown Policy',
        timestamp: Date.now(),
        signal: activeRun.signal,
        agentVerdict: activeRun.verdict,
        simulation: activeRun.simulation,
        txReceipt,
        outcome: txReceipt ? (txReceipt.status === 'success' ? 'executed' : 'aborted') : 'skipped'
      }
      addEntry(entry)
      navigate('/audit')
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'Wallet provider not found' || error.message === 'Please connect your wallet')
      ) {
        useAgentStore.getState().setRunStatus(resolvedRunId, 'awaiting_approval')
        throw new Error('Please connect your wallet')
      }

      useAgentStore.getState().setRunStatus(resolvedRunId, 'aborted')
      const policy = policies.find((item) => item.id === activeRun.policyId)
      const entry: AuditEntry = {
        id: `audit-${Date.now()}`,
        runId: resolvedRunId,
        policyId: activeRun.policyId,
        policyName: policy?.name ?? 'Unknown Policy',
        timestamp: Date.now(),
        signal: activeRun.signal,
        agentVerdict: {
          ...activeRun.verdict,
          shouldAct: false,
          reasoning: error instanceof Error ? error.message : 'Execution failed.'
        },
        simulation: activeRun.simulation,
        outcome: 'aborted'
      }
      addEntry(entry)
      navigate('/audit')
      throw error
    }
  }

  function handleAbort() {
    const activeRun = useAgentStore.getState().runs.find((item) => item.id === resolvedRunId) ?? currentRun
    if (!activeRun) return

    abortRun(resolvedRunId)
    const policy = policies.find((item) => item.id === activeRun.policyId)
    const entry: AuditEntry = {
      id: `audit-${Date.now()}`,
      runId: resolvedRunId,
      policyId: activeRun.policyId ?? '',
      policyName: policy?.name ?? 'Unknown Policy',
      timestamp: Date.now(),
      signal: activeRun.signal,
      agentVerdict: activeRun.verdict ?? {
        shouldAct: false,
        confidence: 0,
        reasoning: 'Aborted by user.',
        recommendedAction: 'alert_only',
        urgency: 'low'
      },
      simulation: activeRun.simulation,
      outcome: 'aborted'
    }
    addEntry(entry)
    navigate('/audit')
  }

  return { run, runs, handleApprove, handleAbort }
}

export { useAgentRun }
