import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { navLinks } from './Sidebar'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

function AppShell() {
  const location = useLocation()
  const isFullHeight =
    location.pathname.startsWith('/run/') || location.pathname.startsWith('/audit')

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <Sidebar />
      <TopBar />
      <div className="fixed left-0 right-0 top-[56px] z-10 border-b border-zinc-800 bg-black/95 px-4 py-3 md:hidden">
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
      <main
        className={
          isFullHeight
            ? 'ml-[220px] h-[calc(100vh-56px)] overflow-hidden pt-[56px]'
            : 'ml-[220px] min-h-[calc(100vh-56px)] overflow-y-auto p-6 pt-[56px]'
        }
      >
        {isFullHeight ? (
          <Outlet />
        ) : (
          <div className="mx-auto flex max-w-[1600px] flex-col gap-6">
            <Outlet />
          </div>
        )}
      </main>
    </div>
  )
}

export default AppShell
