import { Link, Outlet, useLocation } from 'react-router-dom'
import { ChevronLeft, LogOut } from 'lucide-react'
import { useAuth } from '../data/auth'
import Sidebar from './Sidebar'
import { NAV } from './nav'
import ThemeToggle from './ThemeToggle'

export default function AppLayout() {
  const { pathname } = useLocation()
  const { logout } = useAuth()
  // El botón de arriba vuelve un nivel: de una sección a su bloque, de un bloque a Inicio.
  const section = NAV.find((i) => pathname === i.to || pathname.startsWith(i.to + '/'))
  const group = section?.group ?? (pathname === '/resumen' ? 'app' : null)
  const back = pathname.startsWith('/menu/') ? '/overview' : group ? `/menu/${group}` : '/overview'
  const backLabel = pathname.startsWith('/menu/') ? 'Inicio' : group === 'board' ? 'Board' : 'Recallyah'

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Sidebar fijo — solo escritorio */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Barra superior — solo celular y tableta */}
        <header className="z-20 flex shrink-0 items-center gap-3 border-b border-line bg-surface px-4 py-2.5 lg:hidden">
          {pathname === '/overview' ? (
            <img src="/logo.png" alt="" className="h-8 w-8" />
          ) : (
            <Link to={back} className="btn-secondary btn-sm" aria-label="Volver">
              <ChevronLeft size={16} /> {backLabel}
            </Link>
          )}
          <span className="flex-1 truncate text-[15px] font-bold tracking-tight text-ink">{pathname === '/overview' ? 'Recallyah Admin' : ''}</span>
          <ThemeToggle />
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
            className="anim-page mx-auto w-full max-w-content px-4 pb-10 pt-6 sm:px-8 sm:pt-9 lg:px-10 lg:pb-12"
          >
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  )
}
