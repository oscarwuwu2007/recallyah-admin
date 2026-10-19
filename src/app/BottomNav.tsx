import { Link, useLocation } from 'react-router-dom'
import { NAV, isNavActive } from './nav'

// Celular y tableta: las 6 secciones abajo, al alcance del pulgar.
export default function BottomNav() {
  const { pathname } = useLocation()
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-30 grid border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      style={{ gridTemplateColumns: `repeat(${NAV.length}, minmax(0, 1fr))` }}
    >
      {NAV.map((item) => {
        const active = isNavActive(item, pathname)
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 px-1 py-2 text-[10.5px] font-semibold ${
              active ? 'text-accent' : 'text-ink-faint'
            }`}
          >
            <item.icon size={21} strokeWidth={active ? 2.2 : 1.9} aria-hidden />
            <span className="max-w-full truncate">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
