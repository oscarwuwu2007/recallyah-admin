import { Link, useLocation } from 'react-router-dom'
import { NAV, isNavActive } from './nav'

// Lista de navegación del sidebar de escritorio: un solo acento, sin grupos.
export default function NavList({ onNavigate }: { onNavigate?: () => void; large?: boolean } = {}) {
  const { pathname } = useLocation()
  return (
    <nav className="space-y-1">
      {NAV.map((item) => {
        const active = isNavActive(item, pathname)
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors ${
              active ? 'bg-accent-soft text-accent' : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
            }`}
          >
            <item.icon size={19} className="shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
