import { LogOut } from 'lucide-react'
import { useAuth } from '../data/auth'
import NavList from './NavList'

// Sidebar FIJO de escritorio (≥lg). En celular y tableta se usa <BottomNav>.
export default function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <aside
      className="flex h-full shrink-0 flex-col border-r border-line bg-surface"
      style={{ width: 'var(--sidebar-w)' }}
    >
      <div className="flex items-center gap-3 px-5 pb-5 pt-6">
        <img src="/logo.png" alt="Recallyah" className="h-11 w-11 shrink-0" />
        <div className="leading-tight">
          <p className="text-[17px] font-extrabold tracking-tight text-ink">Recallyah</p>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-accent">Admin</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <NavList />
      </div>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2.5">
          <p className="min-w-0 flex-1 truncate text-xs font-medium text-ink-soft" title={user?.email ?? undefined}>
            {user?.email}
          </p>
          <button
            onClick={logout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-surface hover:text-ink"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
