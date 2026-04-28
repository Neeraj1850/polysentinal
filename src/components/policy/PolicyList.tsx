import usePolicyStore from '../../store/policyStore'
import EmptyState from '../shared/EmptyState'
import MonoButton from '../shared/MonoButton'
import SectionHeader from '../shared/SectionHeader'
import PolicyCard from './PolicyCard'

interface PolicyListProps {
  onCreateNew: () => void
  editingPolicyId?: string | null
  onEdit: (id: string) => void
}

function PolicyList({ onCreateNew, editingPolicyId, onEdit }: PolicyListProps) {
  const policies = usePolicyStore((state) => state.policies)
  const setPolicyStatus = usePolicyStore((state) => state.setPolicyStatus)
  const activeAndTriggered = policies.filter((policy) => policy.status !== 'paused')
  const paused = policies.filter((policy) => policy.status === 'paused')

  function handleDelete(id: string) {
    usePolicyStore.getState().deletePolicy(id)
  }

  function handleTogglePause(id: string) {
    const policy = policies.find((item) => item.id === id)
    if (!policy) return
    setPolicyStatus(id, policy.status === 'paused' ? 'active' : 'paused')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <SectionHeader text="Risk Policies" />
        <MonoButton onClick={onCreateNew} variant="primary">+ New Policy</MonoButton>
      </div>

      {policies.length === 0 ? (
        <EmptyState text="No policies yet. Create one to start monitoring markets." />
      ) : (
        <>
          {activeAndTriggered.length > 0 ? (
            <section className="flex flex-col gap-3">
              <SectionHeader muted text="Active" />
              {activeAndTriggered.map((policy) => (
                <PolicyCard
                  key={policy.id}
                  onDelete={handleDelete}
                  onEdit={onEdit}
                  onTogglePause={handleTogglePause}
                  policy={policy}
                />
              ))}
            </section>
          ) : null}

          {paused.length > 0 ? (
            <section className="mt-4 flex flex-col gap-3">
              <SectionHeader muted text="Paused" />
              {paused.map((policy) => (
                <PolicyCard
                  key={policy.id}
                  onDelete={handleDelete}
                  onEdit={onEdit}
                  onTogglePause={handleTogglePause}
                  policy={policy}
                />
              ))}
            </section>
          ) : null}
        </>
      )}

      {editingPolicyId ? <p className="text-xs text-zinc-600">Editing policy {editingPolicyId}</p> : null}
    </div>
  )
}

export default PolicyList
