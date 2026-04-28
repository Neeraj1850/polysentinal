import { Link, useLocation } from 'react-router-dom'

export const navLinks = [
  { to: '/', label: 'Dashboard' },
  { to: '/policies', label: 'Policies' },
  { to: '/audit', label: 'Audit' },
  { to: '/settings', label: 'Settings' }
]

function isActiveRoute(pathname: string, to: string): boolean {
  if (to === '/') return pathname === '/'
  return pathname.startsWith(to)
}

function Sidebar() {
  const { pathname } = useLocation()

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[220px] flex-col border-r border-zinc-800 bg-black px-4 py-5 md:flex">
      <div className="mb-8 border-b border-zinc-800 pb-4">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">PolySentinel</p>
        <h1 className="mt-2 text-lg font-semibold tracking-tight text-white">AI Risk Desk</h1>
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        {navLinks.map((link) => {
          const active = isActiveRoute(pathname, link.to)
          return (
            <Link
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? 'bg-white/10 text-white'
                  : 'text-zinc-500 hover:bg-zinc-900/60 hover:text-zinc-200'
              }`}
              key={link.to}
              to={link.to}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div className="rounded-xl border border-zinc-800 bg-black p-4">
        <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Mode</p>
        <p className="mt-2 text-sm text-zinc-300">
          Prediction markets as live guardrails for onchain decisions.
        </p>
      </div>
    </aside>
  )
}

export default Sidebar
