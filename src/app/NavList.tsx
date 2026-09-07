import { NavLink } from 'react-router-dom'
import { NAV } from './nav'

interface NavListProps {
  /** Se llama al tocar un link (para cerrar el menú móvil). */
  onNavigate?: () => void
  /** Filas más grandes para el menú de pantalla completa en móvil. */
  large?: boolean
}

// La lista de navegación, compartida por el sidebar de escritorio y el menú
// de pantalla completa en móvil.
export default function NavList({ onNavigate, large = false }: NavListProps) {
  return (
    <nav className={large ? 'stagger space-y-0.5' : ''}>
      {NAV.map((item) => (
        <div key={item.to}>
          {item.group !== undefined && (
            <p
              className={`px-2 text-[10px] font-semibold uppercase tracking-[0.09em] text-ink-faint ${
                large ? 'pb-1.5 pt-5' : 'pb-1 pt-6'
              }`}
            >
              {item.group}
            </p>
          )}
          <NavLink
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `mb-0.5 flex items-center gap-3 rounded-lg font-medium transition-colors ${
                large ? 'px-3 py-2.5 text-[15px]' : 'px-2.5 py-2 text-sm'
              } ${
                isActive
                  ? 'bg-accent-soft text-accent-text'
                  : item.soon
                    ? 'text-ink-faint hover:bg-surface-2 hover:text-ink-soft'
                    : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={large ? 19 : 17}
                  className="shrink-0"
                  style={{
                    color: isActive
                      ? 'var(--accent)'
                      : item.soon
                        ? 'var(--hue-muted)'
                        : (item.color ?? 'var(--text-3)'),
                  }}
                />
                <span className="truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        </div>
      ))}
    </nav>
  )
}
