import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchMarkets } from '../../api/polymarket'
import useParsePolicyClaude from '../../hooks/useParsePolicyClaude'
import usePolicyStore from '../../store/policyStore'
import type { PolymarketEvent } from '../../types/market'
import type { ActionType, ParsedPolicyDraft, Policy } from '../../types/policy'
import LoadingDots from '../shared/LoadingDots'
import MonoButton from '../shared/MonoButton'
import SectionHeader from '../shared/SectionHeader'

interface PolicyBuilderProps {
  onComplete?: () => void
}

const ACTION_OPTIONS: Array<{ value: ActionType; title: string; description: string }> = [
  { value: 'swap_to_stable', title: 'Swap to Stable', description: 'Convert tokens to USDC/USDT' },
  { value: 'reduce_exposure', title: 'Reduce Exposure', description: 'Decrease position size by X%' },
  { value: 'alert_only', title: 'Alert Only', description: 'Notify me, no automatic action' },
  { value: 'pause_strategy', title: 'Pause Strategy', description: 'Halt automated strategies' }
]

function actionLabel(action: ActionType): string {
  return ACTION_OPTIONS.find((option) => option.value === action)?.title ?? action
}

function clampPercent(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min))
}

function PolicyBuilder({ onComplete }: PolicyBuilderProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [naturalLanguage, setNaturalLanguage] = useState('')
  const [draft, setDraft] = useState<ParsedPolicyDraft | null>(null)
  const [marketResults, setMarketResults] = useState<PolymarketEvent[]>([])
  const [selectedMarket, setSelectedMarket] = useState<PolymarketEvent | null>(null)
  const [isSearchingMarkets, setIsSearchingMarkets] = useState(false)
  const [editOutcome, setEditOutcome] = useState<'Yes' | 'No'>('Yes')
  const [editDirection, setEditDirection] = useState<'above' | 'below'>('above')
  const [editThreshold, setEditThreshold] = useState(75)
  const [editAction, setEditAction] = useState<ActionType>('alert_only')
  const [editTokenIn, setEditTokenIn] = useState('ETH')
  const [editTokenOut, setEditTokenOut] = useState('USDC')
  const [editAmountPercent, setEditAmountPercent] = useState(50)
  const [policyName, setPolicyName] = useState('')
  const { isParsing, error: parseError, parsePolicy } = useParsePolicyClaude()
  const addPolicy = usePolicyStore((state) => state.addPolicy)
  const navigate = useNavigate()

  const handleParse = useCallback(async () => {
    const result = await parsePolicy(naturalLanguage)
    if (!result) return

    setDraft(result)
    setEditOutcome(result.outcome)
    setEditDirection(result.triggerDirection)
    setEditThreshold(result.threshold)
    setEditAction(result.action)
    setEditTokenIn(result.tokenIn ?? 'ETH')
    setEditTokenOut(result.tokenOut ?? 'USDC')
    setEditAmountPercent(result.amountPercent ?? 50)
    setPolicyName(naturalLanguage.slice(0, 60))
    setIsSearchingMarkets(true)

    try {
      const results = await searchMarkets(result.marketKeywords)
      setMarketResults(results)
      setSelectedMarket(results[0] ?? null)
    } finally {
      setIsSearchingMarkets(false)
    }

    setStep(2)
  }, [naturalLanguage, parsePolicy])

  function handleSave() {
    if (!selectedMarket) return

    const policy: Policy = {
      id: `policy-${Date.now()}`,
      name: policyName,
      naturalLanguage,
      marketId: selectedMarket.id,
      marketTitle: selectedMarket.title,
      outcome: editOutcome,
      triggerDirection: editDirection,
      threshold: editThreshold,
      action: editAction,
      tokenIn: editTokenIn || undefined,
      tokenOut: editTokenOut || undefined,
      amountPercent: editAmountPercent || undefined,
      status: 'active',
      createdAt: Date.now()
    }

    addPolicy(policy)
    onComplete?.()
    navigate('/policies')
  }

  const usesTokens = editAction === 'swap_to_stable' || editAction === 'reduce_exposure'

  if (step === 1) {
    return (
      <div className="flex flex-col gap-4">
        <SectionHeader text="Describe Your Rule" />

        <textarea
          className="min-h-[100px] w-full resize-none rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 transition-colors focus:border-white focus:outline-none"
          onChange={(event) => setNaturalLanguage(event.target.value)}
          placeholder={`Examples:
• "If Fed cut odds go above 80%, swap 40% of my ETH to USDC"
• "Alert me if BTC $100k odds drop below 50%"
• "If Trump win probability exceeds 70%, reduce my exposure by 30%"`}
          value={naturalLanguage}
        />

        {parseError ? <p className="text-xs text-zinc-400">{parseError}</p> : null}

        <MonoButton disabled={!naturalLanguage.trim() || isParsing} onClick={() => void handleParse()} variant="primary">
          {isParsing ? <LoadingDots /> : 'Parse Policy →'}
        </MonoButton>
      </div>
    )
  }

  if (step === 2) {
    return (
      <div className="flex flex-col gap-6">
        {draft?.notes ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-xs italic text-zinc-400">
            <p>{draft.notes}</p>
            <p className="mt-2 text-zinc-600">Confidence: {Math.round(draft.confidence * 100)}%</p>
          </div>
        ) : null}

        <section className="flex flex-col gap-3">
          <SectionHeader text="Select Market" />
          {isSearchingMarkets ? (
            <div className="flex justify-center py-6">
              <LoadingDots />
            </div>
          ) : marketResults.length === 0 ? (
            <p className="text-sm text-zinc-600">No markets found. Try editing your rule.</p>
          ) : (
            marketResults.slice(0, 3).map((market) => {
              const selected = selectedMarket?.id === market.id
              const yesOutcome = market.outcomes.find((outcome) => outcome.title === 'Yes')

              return (
                <button
                  key={market.id}
                  className={`cursor-pointer rounded-xl border p-4 text-left text-sm transition-colors ${
                    selected
                      ? 'border-white bg-white/5 text-white'
                      : 'border-zinc-800 text-zinc-400 hover:border-zinc-600'
                  }`}
                  onClick={() => setSelectedMarket(market)}
                  type="button"
                >
                  <p className="truncate">{market.title}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Yes: {Math.round((yesOutcome?.price ?? 0) * 100)}%
                  </p>
                </button>
              )
            })
          )}
        </section>

        <section className="flex flex-col gap-4">
          <SectionHeader text="Trigger Condition" />
          <div className="grid grid-cols-2 gap-2">
            {(['Yes', 'No'] as const).map((value) => (
              <button
                key={value}
                className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
                  editOutcome === value
                    ? 'border-white bg-white text-black'
                    : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'
                }`}
                onClick={() => setEditOutcome(value)}
                type="button"
              >
                {value}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['above', 'below'] as const).map((value) => (
              <button
                key={value}
                className={`rounded-lg border px-4 py-2 text-sm capitalize transition-colors ${
                  editDirection === value
                    ? 'border-white bg-white text-black'
                    : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'
                }`}
                onClick={() => setEditDirection(value)}
                type="button"
              >
                {value}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-sm text-zinc-400">Threshold (%)</span>
            <div className="flex items-center gap-3">
              <input
                className="w-20 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-center text-sm text-white focus:border-white focus:outline-none"
                max={100}
                min={0}
                onChange={(event) => setEditThreshold(clampPercent(Number(event.target.value)))}
                type="number"
                value={editThreshold}
              />
              <input
                className="flex-1 accent-white"
                max={100}
                min={0}
                onChange={(event) => setEditThreshold(clampPercent(Number(event.target.value)))}
                type="range"
                value={editThreshold}
              />
            </div>
          </label>

          <p className="text-xs italic text-zinc-500">
            If {selectedMarket?.title ?? '...'} {editOutcome} goes {editDirection} {editThreshold}%
          </p>
        </section>

        <section className="flex flex-col gap-3">
          <SectionHeader text="Action" />
          {ACTION_OPTIONS.map((option) => {
            const selected = editAction === option.value

            return (
              <button
                key={option.value}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                  selected ? 'border-white bg-white/5' : 'border-zinc-800 hover:border-zinc-600'
                }`}
                onClick={() => setEditAction(option.value)}
                type="button"
              >
                <p className={`text-sm font-medium ${selected ? 'text-white' : 'text-zinc-300'}`}>{option.title}</p>
                <p className="mt-1 text-xs text-zinc-500">{option.description}</p>
              </button>
            )
          })}
        </section>

        {usesTokens ? (
          <section className="flex flex-col gap-3">
            <SectionHeader text="Token Settings" />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-xs text-zinc-500">Token In</span>
                <input
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                  onChange={(event) => setEditTokenIn(event.target.value)}
                  value={editTokenIn}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-xs text-zinc-500">Amount %</span>
                <input
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                  max={100}
                  min={1}
                  onChange={(event) => setEditAmountPercent(clampPercent(Number(event.target.value), 1, 100))}
                  type="number"
                  value={editAmountPercent}
                />
              </label>

              {editAction === 'swap_to_stable' ? (
                <label className="flex flex-col gap-2 sm:col-span-2">
                  <span className="text-xs text-zinc-500">Token Out</span>
                  <input
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                    onChange={(event) => setEditTokenOut(event.target.value)}
                    value={editTokenOut}
                  />
                </label>
              ) : null}
            </div>
          </section>
        ) : null}

        <section className="flex flex-col gap-3">
          <SectionHeader text="Policy Name" />
          <label className="flex flex-col gap-2">
            <span className="text-sm text-zinc-400">Name this policy</span>
            <input
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
              onChange={(event) => setPolicyName(event.target.value)}
              value={policyName}
            />
          </label>
        </section>

        <div className="flex gap-3">
          <MonoButton onClick={() => setStep(1)} variant="ghost">← Back</MonoButton>
          <MonoButton disabled={!selectedMarket} onClick={() => setStep(3)} variant="primary">Review Policy →</MonoButton>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader text="Review Policy" />

      <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        {[
          ['Policy Name', policyName],
          ['Market', selectedMarket?.title ?? ''],
          ['Trigger', `${editOutcome} ${editDirection} ${editThreshold}%`],
          ['Action', actionLabel(editAction)],
          ...(usesTokens ? [['Token In', editTokenIn]] : []),
          ...(usesTokens && editAction === 'swap_to_stable' ? [['Token Out', editTokenOut]] : []),
          ...(usesTokens ? [['Amount', `${editAmountPercent}%`]] : [])
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-4 border-b border-zinc-800 py-2 last:border-b-0"
          >
            <span className="text-xs text-zinc-500">{label}</span>
            <span className="text-right font-mono text-sm text-white">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <MonoButton onClick={() => setStep(2)} variant="ghost">← Edit</MonoButton>
        <MonoButton onClick={handleSave} variant="primary">Save Policy</MonoButton>
      </div>
    </div>
  )
}

export default PolicyBuilder
