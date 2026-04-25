import { NavLink, Outlet } from 'react-router-dom'
import { navLinks } from './Sidebar'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

function AppShell() {
  return (
    <div className="min-h-screen bg-black text-foreground">
      <Sidebar />
      <TopBar />
      <div className="fixed left-0 right-0 top-[56px] z-10 border-b border-border bg-black/95 px-4 py-3 md:hidden">
        <nav className="flex gap-2 overflow-x-auto">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-xl px-3 py-2 text-sm ${
                  isActive ? 'bg-white text-black' : 'bg-zinc-950 text-zinc-300'
                }`
              }
              to={link.to}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <main className="min-h-screen px-4 pb-6 pt-[120px] md:ml-[220px] md:px-6 md:pt-[56px]">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-6 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AppShell
