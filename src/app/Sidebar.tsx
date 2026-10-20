import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useAuth } from '../data/auth'
import NavList from './NavList'
import { GROUP_ICON, GROUP_LABEL, isNavActive, navFor } from './nav'
import ThemeToggle from './ThemeToggle'

const KEY = 'recallyah-admin-sidebar'

// Sidebar de escritorio (≥lg): en texto, con bloques desplegables y colapsable.
// En celular y tableta, Inicio muestra botones grandes (Launcher).
export default function Sidebar() {
  const { user, logout, isOwner } = useAuth()
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1'
    } catch {
      return false
    }
  })

  function toggle() {
    setCollapsed((c) => {
      try {
        localStorage.setItem(KEY, c ? '0' : '1')
      } catch {
        /* sin almacenamiento */
      }
      return !c
    })
  }

  return (
    <aside
      className="flex h-full shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200"
      style={{ width: collapsed ? 68 : 252 }}
    >
      <div className={`flex items-center pb-3 pt-5 ${collapsed ? 'justify-center' : 'justify-between px-4'}`}>
        {!collapsed && (
          <div className="flex min-w-0 items-center gap-2.5">
            <img src="/logo.png" alt="" className="h-9 w-9 shrink-0" />
            <span className="truncate text-[15px] font-bold tracking-tight text-ink">Recallyah Admin</span>
          </div>
        )}
        <button
          onClick={toggle}
          aria-label={collapsed ? 'Mostrar menú' : 'Ocultar menú'}
          title={collapsed ? 'Mostrar menú' : 'Ocultar menú'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
        >
          {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
      </div>

      {collapsed ? (
        <div className="flex flex-1 flex-col items-center gap-1.5 overflow-y-auto pt-2">
          {navFor(isOwner)
            .filter((i) => i.group === 'app')
            .map((i) => (
              <Link
                key={i.to}
                to={i.to}
                title={i.label}
                aria-label={i.label}
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                  isNavActive(i, pathname) ? 'bg-accent-soft text-accent-text' : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
                }`}
              >
                <i.icon size={20} strokeWidth={1.9} />
              </Link>
            ))}
          <button
            onClick={toggle}
            aria-label={GROUP_LABEL.board}
            title={GROUP_LABEL.board}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <GROUP_ICON.board size={20} strokeWidth={1.9} />
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-3 pb-4">
          <NavList />
        </div>
      )}

      <div className={`flex border-t border-line p-3 ${collapsed ? 'flex-col items-center gap-1' : 'items-center justify-between'}`}>
        {!collapsed && <span className="min-w-0 truncate pl-1 text-xs text-ink-faint">{user?.email}</span>}
        <div className={`flex ${collapsed ? 'flex-col' : ''} items-center gap-1`}>
          <ThemeToggle />
          <button
            onClick={logout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  )
}
