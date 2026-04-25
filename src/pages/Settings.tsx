import { useEffect, useState } from 'react'
import { chainOptions } from '../config/chains'
import { LOCAL_STORAGE_KEYS } from '../config/constants'
import SectionHeader from '../components/shared/SectionHeader'
import MonoButton from '../components/shared/MonoButton'
import { useWallet } from '../hooks/useWallet'
import { truncateAddress } from '../utils/format'

function Settings() {
  const { address, chain, disconnect, ensName } = useWallet()
  const [anthropicKey, setAnthropicKey] = useState('')
  const [polymarketKey, setPolymarketKey] = useState('')
  const [preferredChain, setPreferredChain] = useState<'base' | 'polygon'>('base')
  const [slippage, setSlippage] = useState('0.5')
  const [tokenOut, setTokenOut] = useState('USDC')
  const [gas, setGas] = useState('20')
  const [notifyOnly, setNotifyOnly] = useState(true)
  const [webhookUrl, setWebhookUrl] = useState('')

  useEffect(() => {
    setAnthropicKey(localStorage.getItem(LOCAL_STORAGE_KEYS.anthropic) ?? '')
    setPolymarketKey(localStorage.getItem(LOCAL_STORAGE_KEYS.polymarket) ?? '')
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.settings)
      const parsed = raw
        ? (JSON.parse(raw) as {
            preferredChain?: 'base' | 'polygon'
            slippage?: number
            tokenOut?: string
            gas?: string
            notifyOnly?: boolean
            webhookUrl?: string
          })
        : null
      setPreferredChain(parsed?.preferredChain ?? 'base')
      setSlippage(String(parsed?.slippage ?? 0.5))
      setTokenOut(parsed?.tokenOut ?? 'USDC')
      setGas(parsed?.gas ?? '20')
      setNotifyOnly(parsed?.notifyOnly ?? true)
      setWebhookUrl(parsed?.webhookUrl ?? '')
    } catch {
      setPreferredChain('base')
    }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader description="Manage wallet access, API keys, and default execution preferences." title="Settings" />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel flex flex-col gap-4">
          <h3 className="font-semibold tracking-tight text-white">Wallet & Chain</h3>
          <p className="text-zinc-400">{ensName ?? truncateAddress(address)}</p>
          <select
            aria-label="Preferred chain"
            className="field-base"
            onChange={(event) => setPreferredChain(event.target.value as 'base' | 'polygon')}
            value={preferredChain}
          >
            {chainOptions.map((option) => (
              <option key={option.key} value={option.key}>{option.name}</option>
            ))}
          </select>
          <p className="text-sm text-zinc-500">{chain?.name ?? 'No chain selected'}</p>
          <MonoButton onClick={() => disconnect()} variant="ghost">Disconnect</MonoButton>
        </section>

        <section className="panel flex flex-col gap-4">
          <h3 className="font-semibold tracking-tight text-white">API Keys</h3>
          <input className="field-base" onChange={(event) => setAnthropicKey(event.target.value)} placeholder="Anthropic API Key" type="password" value={anthropicKey} />
          <input className="field-base" onChange={(event) => setPolymarketKey(event.target.value)} placeholder="Polymarket API Key" type="password" value={polymarketKey} />
          <MonoButton
            onClick={() => {
              localStorage.setItem(LOCAL_STORAGE_KEYS.anthropic, anthropicKey)
              localStorage.setItem(LOCAL_STORAGE_KEYS.polymarket, polymarketKey)
              localStorage.setItem(LOCAL_STORAGE_KEYS.settings, JSON.stringify({
                preferredChain,
                slippage: Number(slippage),
                tokenOut,
                gas,
                notifyOnly,
                webhookUrl
              }))
            }}
          >
            Save Keys
          </MonoButton>
        </section>

        <section className="panel flex flex-col gap-4">
          <h3 className="font-semibold tracking-tight text-white">Default Policy Preferences</h3>
          <label className="text-sm text-zinc-300">Default slippage tolerance (%)</label>
          <input className="field-base" onChange={(event) => setSlippage(event.target.value)} value={slippage} />
          <label className="text-sm text-zinc-300">Default stable destination</label>
          <select className="field-base" onChange={(event) => setTokenOut(event.target.value)} value={tokenOut}>
            <option value="USDC">USDC</option>
            <option value="USDT">USDT</option>
            <option value="DAI">DAI</option>
          </select>
          <label className="text-sm text-zinc-300">Max gas willing to pay (gwei)</label>
          <input className="field-base" onChange={(event) => setGas(event.target.value)} value={gas} />
        </section>

        <section className="panel flex flex-col gap-4">
          <h3 className="font-semibold tracking-tight text-white">Notifications</h3>
          <label className="flex items-center gap-3 text-zinc-300">
            <input checked={notifyOnly} onChange={(event) => setNotifyOnly(event.target.checked)} type="checkbox" />
            Alert me when policy triggers (no auto-execute)
          </label>
          <input className="field-base" onChange={(event) => setWebhookUrl(event.target.value)} placeholder="Webhook URL (placeholder)" value={webhookUrl} />
        </section>
      </div>
    </div>
  )
}

export default Settings
