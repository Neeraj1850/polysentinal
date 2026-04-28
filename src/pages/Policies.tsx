import { useState } from 'react'
import PolicyBuilder from '../components/policy/PolicyBuilder'
import PolicyList from '../components/policy/PolicyList'
import SectionHeader from '../components/shared/SectionHeader'

function Policies() {
  const [showBuilder, setShowBuilder] = useState(false)
  const [editingPolicyId, setEditingPolicyId] = useState<string | null>(null)

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <PolicyList
        editingPolicyId={editingPolicyId}
        onCreateNew={() => setShowBuilder(true)}
        onEdit={(id) => {
          setEditingPolicyId(id)
          setShowBuilder(true)
        }}
      />

      {showBuilder ? (
        <div className="border-t border-[#1a1a1a] pt-8">
          <SectionHeader text="Create New Policy" />
          <div className="mt-4">
            <PolicyBuilder
              onComplete={() => {
                setShowBuilder(false)
                setEditingPolicyId(null)
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Policies
