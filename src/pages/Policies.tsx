import { useState } from 'react'
import PolicyBuilder from '../components/policy/PolicyBuilder'
import PolicyList from '../components/policy/PolicyList'
import SectionHeader from '../components/shared/SectionHeader'
import { usePolicy } from '../hooks/usePolicy'

function Policies() {
  const [isParsing, setIsParsing] = useState(false)
  const { policies, deletePolicy, parsePolicy, savePolicy, setPolicyStatus, updatePolicy } = usePolicy()

  async function handleParse(input: string) {
    setIsParsing(true)
    try {
      return await parsePolicy(input)
    } finally {
      setIsParsing(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <SectionHeader
        description="Create, review, and manage the risk rules that watch your prediction markets."
        title="Risk Policies"
      />

      <PolicyList
        onDelete={deletePolicy}
        onRename={(policyId, name) => updatePolicy(policyId, { name })}
        onToggleStatus={(policy) => setPolicyStatus(policy.id, policy.status === 'paused' ? 'active' : 'paused')}
        policies={policies}
      />

      <SectionHeader title="Create Policy" />
      <PolicyBuilder
        isParsing={isParsing}
        onParse={handleParse}
        onSave={({ naturalLanguage, parsed, market }) =>
          savePolicy({
            action: parsed.action,
            amountPercent: parsed.amountPercent,
            marketId: market.id,
            marketTitle: market.title,
            name: `${market.title.slice(0, 40)} Guardrail`,
            naturalLanguage,
            outcome: parsed.outcome,
            status: 'active',
            threshold: parsed.threshold,
            tokenIn: parsed.tokenIn,
            tokenOut: parsed.tokenOut,
            triggerDirection: parsed.triggerDirection
          })
        }
      />
    </div>
  )
}

export default Policies
