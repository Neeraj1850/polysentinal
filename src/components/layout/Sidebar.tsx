import { NavLink } from 'react-router-dom'

export const navLinks = [
  { to: '/', label: 'Dashboard' },
  { to: '/policies', label: 'Policies' },
  { to: '/audit', label: 'Audit Trail' },
  { to: '/settings', label: 'Settings' }
]

function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[220px] flex-col border-r border-border bg-black px-4 py-5 md:flex">
      <div className="mb-8 border-b border-border pb-4">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">PolySentinel</p>
        <h1 className="mt-2 text-lg font-semibold tracking-tight text-white">AI Risk Desk</h1>
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            className={({ isActive }) =>
              `rounded-xl px-3 py-2 text-sm transition ${
                isActive ? 'bg-white text-black' : 'text-zinc-300 hover:bg-zinc-900'
              }`
            }
            to={link.to}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Mode</p>
        <p className="mt-2 text-sm text-zinc-300">Prediction markets as live guardrails for onchain decisions.</p>
      </div>
    </aside>
  )
}

export default Sidebar
