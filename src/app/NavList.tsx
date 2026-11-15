import { Link, useLocation } from 'react-router-dom'
import { navFor, isNavActive } from './nav'
import { useAuth } from '../data/auth'

export default function NavList({ onNavigate }: { onNavigate?: () => void } = {}) {
  const { pathname } = useLocation()
  const { isOwner } = useAuth()
  const items = navFor(isOwner)

  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const active = isNavActive(item, pathname)
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors ${
              active ? 'bg-accent-soft text-accent-text' : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
            }`}
          >
            <item.icon size={20} className="shrink-0" strokeWidth={1.9} />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
