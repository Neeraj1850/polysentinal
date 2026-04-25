import EmptyState from '../shared/EmptyState'
import PolicyCard from './PolicyCard'
import type { Policy } from '../../types/policy'

interface PolicyListProps {
  policies: Policy[]
  compact?: boolean
  onDelete?: (policyId: string) => void
  onRename?: (policyId: string, name: string) => void
  onToggleStatus?: (policy: Policy) => void
}

function PolicyList(props: PolicyListProps) {
  if (props.policies.length === 0) {
    return (
      <EmptyState
        description="Create a plain-English rule and PolySentinel will monitor it for you."
        title="No policies yet"
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {props.policies.map((policy) => (
        <PolicyCard key={policy.id} policy={policy} {...props} />
      ))}
    </div>
  )
}

export default PolicyList
