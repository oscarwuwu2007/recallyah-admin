import { NavLink } from 'react-router-dom'
import { useAuth } from '../../data/auth'

const TABS = [
  { to: '/analytics', label: 'Crecimiento' },
  { to: '/engagement', label: 'Constancia' },
  { to: '/monetization', label: 'Ingresos' },
  { to: '/gcoins', label: 'GCoins' },
]

// Pestañas que unen las 4 pantallas de métricas en una sola sección del menú.
export default function MetricsTabs() {
  const { isOwner } = useAuth()
  return (
    <div className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-2xl bg-surface-2 p-1">
      {TABS.filter((t) => isOwner || (t.to !== '/monetization' && t.to !== '/gcoins')).map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) =>
            `shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              isActive ? 'bg-surface text-ink shadow-soft' : 'text-ink-soft hover:text-ink'
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </div>
  )
}
