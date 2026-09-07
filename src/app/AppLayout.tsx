import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import Sidebar from './Sidebar'
import MobileMenu from './MobileMenu'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  // Cerrar el menú al navegar.
  useEffect(() => setMenuOpen(false), [pathname])

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Sidebar fijo — solo escritorio */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Barra superior — solo móvil, fija arriba */}
        <header className="z-20 flex shrink-0 items-center gap-3 border-b border-line bg-surface px-4 py-2.5 lg:hidden">
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menú"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft hover:bg-surface-2"
          >
            <Menu size={20} />
          </button>
          <img src="/logo.png" alt="" className="h-7 w-7" />
          <span className="text-[15px] font-bold tracking-tight text-ink">Recallyah Admin</span>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div
            key={pathname}
            className="anim-page mx-auto w-full max-w-content px-4 py-6 sm:px-8 sm:py-9 lg:px-10"
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
