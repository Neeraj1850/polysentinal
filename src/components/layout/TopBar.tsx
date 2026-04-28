import { ConnectKitButton } from 'connectkit'
import { useLocation } from 'react-router-dom'
import StatusPill from '../shared/StatusPill'
import { useWallet } from '../../hooks/useWallet'
import { truncateAddress } from '../../utils/format'

function TopBar() {
  const location = useLocation()
  const { address, isConnected, chain } = useWallet()

  return (
    <header className="fixed left-0 right-0 top-0 z-20 flex h-[56px] items-center justify-between border-b border-zinc-800 bg-black/95 px-4 backdrop-blur md:left-[220px] md:px-6">
      <div className="flex items-center gap-3">
        <StatusPill
          label={isConnected ? `Connected · ${chain?.name ?? 'Unknown chain'}` : 'Wallet disconnected'}
          variant={isConnected ? 'active' : 'warning'}
        />
        <span className="hidden text-xs uppercase tracking-[0.2em] text-zinc-500 sm:inline">{location.pathname}</span>
      </div>

      <ConnectKitButton.Custom>
        {({ isConnected: connected, show }) => (
          <button
            aria-label="Connect Wallet"
            className="rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
            onClick={show}
            type="button"
          >
            {connected && address
              ? `${truncateAddress(address)} · ${chain?.name ?? 'Unknown chain'}`
              : 'Connect Wallet'}
          </button>
        )}
      </ConnectKitButton.Custom>
    </header>
  )
}

export default TopBar
