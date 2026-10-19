import { NavLink } from 'react-router-dom'

const TABS = [
  { to: '/analytics', label: 'Analíticas' },
  { to: '/engagement', label: 'Constancia' },
  { to: '/monetization', label: 'Ingresos' },
  { to: '/gcoins', label: 'GCoins' },
]

// Pestañas que unen las 4 pantallas de métricas en una sola sección del menú.
export default function MetricsTabs() {
  return (
    <div className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-2xl bg-surface-2 p-1">
      {TABS.map((t) => (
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
