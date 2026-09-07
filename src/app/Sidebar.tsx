import { useAuth } from '../data/auth'
import NavList from './NavList'

// Sidebar FIJO de escritorio (≥lg). En móvil se usa <MobileMenu> en su lugar.
export default function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <aside
      className="flex h-full shrink-0 flex-col border-r border-line bg-surface"
      style={{ width: 'var(--sidebar-w)' }}
    >
      <div className="flex items-center gap-3 px-4 pb-4 pt-5">
        <img src="/logo.png" alt="Recallyah" className="h-10 w-10 shrink-0" />
        <div className="leading-tight">
          <p className="text-[15px] font-bold tracking-tight text-ink">Recallyah</p>
          <p className="text-[10px] font-medium uppercase tracking-wide text-ink-faint">Admin</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-4">
        <NavList />
      </div>

      <div className="border-t border-line p-3">
        <p className="truncate px-1 text-xs text-ink-soft" title={user?.email ?? undefined}>
          {user?.email}
        </p>
        <button
          onClick={logout}
          className="mt-1.5 rounded-md px-1 py-0.5 text-xs font-medium text-ink-faint transition-colors hover:text-ink"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
