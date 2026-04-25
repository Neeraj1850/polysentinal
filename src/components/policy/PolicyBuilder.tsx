import { useMemo, useState } from 'react'
import MonoButton from '../shared/MonoButton'
import { TOKEN_LIST } from '../../config/constants'
import type { PolymarketEvent } from '../../types/market'
import type { ActionType } from '../../types/policy'
import type { ParsedPolicyDraft } from '../../hooks/usePolicy'

interface PolicyBuilderProps {
  isParsing: boolean
  onParse: (input: string) => Promise<{ parsed: ParsedPolicyDraft; suggestions: PolymarketEvent[] }>
  onSave: (payload: {
    naturalLanguage: string
    parsed: ParsedPolicyDraft
    market: PolymarketEvent
  }) => void
}

function PolicyBuilder({ isParsing, onParse, onSave }: PolicyBuilderProps) {
  const [input, setInput] = useState('')
  const [draft, setDraft] = useState<ParsedPolicyDraft | null>(null)
  const [suggestions, setSuggestions] = useState<PolymarketEvent[]>([])
  const [selectedMarketId, setSelectedMarketId] = useState<string>('')
  const [step, setStep] = useState<'input' | 'edit' | 'review'>('input')
  const tokenOptions = Object.values(TOKEN_LIST.base)
  const selectedMarket = useMemo(() => suggestions.find((market) => market.id === selectedMarketId) ?? suggestions[0], [selectedMarketId, suggestions])

  async function handleParse() {
    const result = await onParse(input)
    setDraft(result.parsed)
    setSuggestions(result.suggestions)
    setSelectedMarketId(result.suggestions[0]?.id ?? '')
    setStep('edit')
  }

  function updateDraft<K extends keyof ParsedPolicyDraft>(key: K, value: ParsedPolicyDraft[K]) {
    if (!draft) return
    setDraft({ ...draft, [key]: value })
  }

  function tokenHint(address?: string): string {
    if (!address) return 'Leave blank to use the saved defaults from Settings.'
    const match = tokenOptions.find((token) => token.address.toLowerCase() === address.toLowerCase())
    return match ? `${match.symbol} · ${match.address}` : 'Custom token address'
  }

  const actionOptions: Array<{ value: ActionType; description: string }> = [
    { value: 'swap_to_stable', description: 'Swap risk into a stable asset.' },
    { value: 'reduce_exposure', description: 'Cut a portion of the position.' },
    { value: 'alert_only', description: 'Notify without executing.' },
    { value: 'pause_strategy', description: 'Pause the active strategy.' }
  ]

  return (
    <div className="panel flex flex-col gap-5">
      <div className="flex gap-2 text-xs uppercase tracking-[0.2em] text-zinc-500">
        {['1. Parse', '2. Refine', '3. Review'].map((label, index) => (
          <span key={label} className={`rounded-full border px-3 py-1 ${index === (step === 'input' ? 0 : step === 'edit' ? 1 : 2) ? 'border-white/20 bg-white/10 text-white' : 'border-zinc-800 text-zinc-500'}`}>
            {label}
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm text-zinc-300">Describe your rule in plain English</label>
        <textarea
          aria-label="Describe your rule in plain English"
          className="field-base min-h-32"
          onChange={(event) => setInput(event.target.value)}
          placeholder="If the odds of a US rate cut in 2025 go above 80%, swap half my ETH into USDC on Base"
          value={input}
        />
        <MonoButton aria-label="Parse policy" disabled={!input.trim() || isParsing} onClick={handleParse}>
          {isParsing ? 'Parsing…' : 'Parse Policy'}
        </MonoButton>
      </div>

      {draft && step === 'edit' ? (
        <div className="grid gap-5">
          <div className="grid gap-3">
            <p className="text-sm text-zinc-300">Pick a Polymarket market</p>
            {suggestions.map((market) => (
              <button
                key={market.id}
                aria-label={`Select ${market.title}`}
                className={`rounded-xl border p-4 text-left ${selectedMarketId === market.id ? 'border-white bg-zinc-900' : 'border-zinc-800 bg-black'}`}
                onClick={() => setSelectedMarketId(market.id)}
                type="button"
              >
                <p className="font-medium text-white">{market.title}</p>
                <p className="text-sm text-zinc-500">{market.description}</p>
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <p className="text-sm text-zinc-300">Outcome</p>
              <div className="grid grid-cols-2 gap-2">
                {(['Yes', 'No'] as const).map((value) => (
                  <button
                    key={value}
                    className={`rounded-xl border px-3 py-2 text-sm ${draft.outcome === value ? 'border-white bg-zinc-900 text-white' : 'border-zinc-800 bg-black text-zinc-400'}`}
                    onClick={() => updateDraft('outcome', value)}
                    type="button"
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-sm text-zinc-300">Trigger direction</p>
              <div className="grid grid-cols-2 gap-2">
                {(['above', 'below'] as const).map((value) => (
                  <button
                    key={value}
                    className={`rounded-xl border px-3 py-2 text-sm capitalize ${draft.triggerDirection === value ? 'border-white bg-zinc-900 text-white' : 'border-zinc-800 bg-black text-zinc-400'}`}
                    onClick={() => updateDraft('triggerDirection', value)}
                    type="button"
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-sm text-zinc-300">Threshold</span>
              <input className="field-base" max={100} min={0} onChange={(event) => updateDraft('threshold', Number(event.target.value))} type="number" value={draft.threshold} />
              <input className="accent-white" max={100} min={0} onChange={(event) => updateDraft('threshold', Number(event.target.value))} type="range" value={draft.threshold} />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-zinc-300">Amount {draft.amountPercent ?? 30}%</span>
              <input className="field-base" max={100} min={1} onChange={(event) => updateDraft('amountPercent', Number(event.target.value))} type="number" value={draft.amountPercent ?? 30} />
              <input className="accent-white" max={100} min={1} onChange={(event) => updateDraft('amountPercent', Number(event.target.value))} type="range" value={draft.amountPercent ?? 30} />
            </label>
          </div>

          <div className="grid gap-2">
            {actionOptions.map((option) => (
              <label key={option.value} className="flex items-start gap-3 rounded-xl border border-zinc-800 p-4">
                <input checked={draft.action === option.value} onChange={() => updateDraft('action', option.value)} type="radio" />
                <div>
                  <p className="text-white">{option.value.replaceAll('_', ' ')}</p>
                  <p className="text-sm text-zinc-500">{option.description}</p>
                </div>
              </label>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-sm text-zinc-300">Token In</span>
              <input className="field-base" onChange={(event) => updateDraft('tokenIn', event.target.value)} placeholder={TOKEN_LIST.base.ETH.address} value={draft.tokenIn ?? ''} />
              <p className="text-xs text-zinc-500">{tokenHint(draft.tokenIn)}</p>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm text-zinc-300">Token Out</span>
              <input className="field-base" onChange={(event) => updateDraft('tokenOut', event.target.value)} placeholder={TOKEN_LIST.base.USDC.address} value={draft.tokenOut ?? ''} />
              <p className="text-xs text-zinc-500">{tokenHint(draft.tokenOut)}</p>
            </label>
          </div>

          <MonoButton aria-label="Review Policy" disabled={!selectedMarket} onClick={() => setStep('review')}>
            Review Policy
          </MonoButton>
        </div>
      ) : null}

      {draft && step === 'review' ? (
        <div className="grid gap-4">
          <div className="rounded-xl border border-zinc-800 bg-black p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Review</p>
            <p className="mt-3 font-medium text-white">{selectedMarket?.title ?? 'Selected market'}</p>
            <p className="mt-2 text-zinc-300">
              If {draft.outcome} moves {draft.triggerDirection} {draft.threshold}%, then {draft.action.replaceAll('_', ' ')}
              {draft.amountPercent ? ` with ${draft.amountPercent}% size` : ''}.
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              {draft.tokenIn ?? 'Default risk asset'} → {draft.tokenOut ?? 'Default stable asset'}
            </p>
          </div>

          <div className="flex gap-3">
            <MonoButton aria-label="Edit Policy" onClick={() => setStep('edit')} variant="ghost">Edit</MonoButton>
            <MonoButton aria-label="Save Policy" disabled={!selectedMarket} onClick={() => selectedMarket && onSave({ naturalLanguage: input, parsed: draft, market: selectedMarket })}>
              Save Policy
            </MonoButton>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default PolicyBuilder
