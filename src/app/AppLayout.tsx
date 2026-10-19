import { Outlet, useLocation } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../data/auth'
import Sidebar from './Sidebar'
import BottomNav from './BottomNav'

export default function AppLayout() {
  const { pathname } = useLocation()
  const { logout } = useAuth()

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Sidebar fijo — solo escritorio */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Barra superior — solo celular y tableta */}
        <header className="z-20 flex shrink-0 items-center gap-3 border-b border-line bg-surface px-4 py-2.5 lg:hidden">
          <img src="/logo.png" alt="" className="h-8 w-8" />
          <span className="flex-1 text-[15px] font-bold tracking-tight text-ink">Recallyah Admin</span>
          <button
            onClick={logout}
            aria-label="Cerrar sesión"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-soft hover:bg-surface-2"
          >
            <LogOut size={19} />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div
            key={pathname}
            className="anim-page mx-auto w-full max-w-content px-4 pb-28 pt-6 sm:px-8 sm:pt-9 lg:px-10 lg:pb-12"
          >
            <Outlet />
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  )
}
