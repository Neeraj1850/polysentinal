import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import MonoButton from '../components/shared/MonoButton'
import SectionHeader from '../components/shared/SectionHeader'
import WatchlistPanel from '../components/dashboard/WatchlistPanel'
import PolicyList from '../components/policy/PolicyList'
import StatusPill from '../components/shared/StatusPill'
import { useAgentRun } from '../hooks/useAgentRun'
import { useMarkets } from '../hooks/useMarkets'
import { usePolicy } from '../hooks/usePolicy'
import { useAuditLog } from '../hooks/useAuditLog'
import { formatDateTime } from '../utils/format'

function Dashboard() {
  const navigate = useNavigate()
  const { watchedMarkets, search, setSearch, searchResults, toggleWatch, simulateTrigger } = useMarkets()
  const { activePolicies, evaluatePolicies, setPolicyStatus } = usePolicy()
  const { recentEntries } = useAuditLog()
  const { beginRun } = useAgentRun()
  const lastTriggeredKey = useRef<string>('')

  const policyCounts = useMemo(
    () =>
      activePolicies.reduce<Record<string, number>>((accumulator, policy) => {
        accumulator[policy.marketId] = (accumulator[policy.marketId] ?? 0) + 1
        return accumulator
      }, {}),
    [activePolicies]
  )

  const displayMarkets = search.trim().length > 1 ? searchResults : watchedMarkets

  async function handleSimulateTrigger() {
    const market = watchedMarkets[0]
    const policy = activePolicies.find((item) => item.marketId === market?.id)
    if (!market || !policy) return
    simulateTrigger(market.id, 0.76)
    setPolicyStatus(policy.id, 'triggered')
    const runId = await beginRun(policy, {
      marketId: market.id,
      marketTitle: market.title,
      outcome: policy.outcome,
      price: 0.76,
      threshold: policy.threshold,
      direction: policy.triggerDirection,
      delta24h: 4
    })
    navigate(`/run/${runId}`)
  }

  useEffect(() => {
    const triggered = evaluatePolicies(watchedMarkets)[0]
    if (!triggered) return
    const key = `${triggered.policy.id}:${Math.round(triggered.price * 1000)}`
    if (lastTriggeredKey.current === key) return
    lastTriggeredKey.current = key

    void beginRun(triggered.policy, {
      marketId: triggered.market.id,
      marketTitle: triggered.market.title,
      outcome: triggered.policy.outcome,
      price: triggered.price,
      threshold: triggered.policy.threshold,
      direction: triggered.policy.triggerDirection,
      delta24h: 4
    }).then((runId) => navigate(`/run/${runId}`))
  }, [beginRun, evaluatePolicies, navigate, watchedMarkets])

  return (
    <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
      <section className="flex flex-col gap-4">
        <SectionHeader
          action={
            watchedMarkets[0] ? (
              <MonoButton aria-label="Simulate Trigger" onClick={() => void handleSimulateTrigger()}>
                Simulate Trigger
              </MonoButton>
            ) : undefined
          }
          description="Search, watch, and monitor live prediction markets."
          title="Live Watchlist"
        />

        <input
          aria-label="Search Polymarket markets"
          className="field-base"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search Polymarket markets"
          value={search}
        />

        <WatchlistPanel
          markets={displayMarkets}
          onToggleWatch={toggleWatch}
          policyCounts={policyCounts}
          watchedIds={watchedMarkets.map((market) => market.id)}
        />
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <SectionHeader
            action={
              <MonoButton aria-label="New Policy" onClick={() => navigate('/policies')}>
                New Policy
              </MonoButton>
            }
            description="Every active rule attached to your monitored markets."
            title="Active Policies"
          />
          <PolicyList compact policies={activePolicies} />
        </div>

        <div className="flex flex-col gap-4">
          <SectionHeader title="Recent Activity" />
          <div className="panel flex flex-col gap-4">
            {recentEntries.length === 0 ? (
              <p className="text-zinc-500">No runs yet. Trigger a policy to generate the first audit entry.</p>
            ) : (
              recentEntries.map((entry) => (
                <button
                  key={entry.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black px-4 py-3 text-left"
                  onClick={() => navigate(`/audit/${entry.runId}`)}
                  type="button"
                >
                  <div>
                    <p className="font-medium text-white">{entry.policyName}</p>
                    <p className="text-sm text-zinc-500">{formatDateTime(entry.timestamp)}</p>
                  </div>
                  <StatusPill label={entry.outcome} variant={entry.outcome === 'executed' ? 'active' : 'warning'} />
                </button>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
