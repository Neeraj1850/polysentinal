import { useNavigate } from 'react-router-dom'
import MarketBrowser from '../components/dashboard/MarketBrowser'
import WatchlistPanel from '../components/dashboard/WatchlistPanel'
import EmptyState from '../components/shared/EmptyState'
import MonoButton from '../components/shared/MonoButton'
import SectionHeader from '../components/shared/SectionHeader'
import StatusPill from '../components/shared/StatusPill'
import useMarkets from '../hooks/useMarkets'
import useAuditStore from '../store/auditStore'
import usePolicyStore from '../store/policyStore'
import { formatRelativeTime } from '../utils/format'

function Dashboard() {
  const navigate = useNavigate()
  useMarkets()
  const policies = usePolicyStore((state) => state.policies)
  const entries = useAuditStore((state) => state.entries)

  const activePolicies = policies.filter((policy) => policy.status === 'active')
  const recentEntries = entries.slice(0, 3)

  return (
    <div className="flex min-h-full gap-6">
      <div className="min-w-0 flex-1">
        <MarketBrowser />
      </div>

      <aside className="flex w-72 shrink-0 flex-col gap-6">
        <div>
          <WatchlistPanel />
        </div>

        <div className="border-t border-[#1a1a1a]" />

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <SectionHeader text="Active Policies" />
            <MonoButton
              className="px-3 py-1.5 text-xs"
              onClick={() => navigate('/policies')}
              variant="primary"
            >
              + New
            </MonoButton>
          </div>

          {activePolicies.length === 0 ? (
            <EmptyState text="No active policies." />
          ) : (
            <div className="flex flex-col">
              {activePolicies.slice(0, 4).map((policy) => (
                <div
                  className="flex items-center justify-between border-b border-[#1a1a1a] py-2.5 last:border-b-0"
                  key={policy.id}
                >
                  <span className="flex-1 truncate pr-2 text-xs text-zinc-300">{policy.name}</span>
                  <StatusPill
                    text={`${policy.outcome} ${policy.triggerDirection === 'above' ? '>' : '<'} ${policy.threshold}%`}
                    variant="muted"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#1a1a1a]" />

        <div className="flex flex-col gap-3">
          <SectionHeader text="Recent Activity" />
          {recentEntries.length === 0 ? (
            <EmptyState text="No activity yet." />
          ) : (
            <div className="flex flex-col">
              {recentEntries.map((entry) => (
                <div
                  className="flex items-center justify-between border-b border-[#1a1a1a] py-2.5 last:border-b-0"
                  key={entry.id}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-xs text-zinc-300">{entry.policyName}</span>
                    <span className="text-[10px] text-zinc-600">
                      {formatRelativeTime(entry.timestamp)}
                    </span>
                  </div>
                  <StatusPill
                    text={entry.outcome.charAt(0).toUpperCase() + entry.outcome.slice(1)}
                    variant={entry.outcome === 'executed' ? 'active' : 'muted'}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}

export default Dashboard
