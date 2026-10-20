import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { GROUP_ICON, GROUP_LABEL, navFor, isNavActive } from './nav'
import type { NavItem } from './nav'
import { useAuth } from '../data/auth'

const KEY = 'recallyah-admin-nav-closed'

const loadClosed = (): NavItem['group'][] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

// Navegación en texto, con cada bloque (Recallyah / Recallyah Board) desplegable.
export default function NavList({ onNavigate }: { onNavigate?: () => void; large?: boolean } = {}) {
  const { pathname } = useLocation()
  const { isOwner } = useAuth()
  const [closed, setClosed] = useState(loadClosed)
  const items = navFor(isOwner)

  function toggle(g: NavItem['group']) {
    const next = closed.includes(g) ? closed.filter((x) => x !== g) : [...closed, g]
    setClosed(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* sin almacenamiento */
    }
  }

  const top = items.filter((i) => i.group === 'app')
  const board = items.filter((i) => i.group === 'board')
  const boardClosed = closed.includes('board')
  const BoardIcon = GROUP_ICON.board
  const boardActive = board.some((i) => isNavActive(i, pathname))

  return (
    <nav className="space-y-1">
      {/* Carpetas sueltas: cada una es una pantalla, con su icono. */}
      {top.map((item) => {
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

      {/* Recallyah Board: la única carpeta con subcarpetas (sin icono). */}
      {board.length > 0 && (
        <div className="pt-1">
          <button
            onClick={() => toggle('board')}
            aria-expanded={!boardClosed}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold transition-colors ${
              boardActive ? 'text-accent-text' : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
            } ${boardActive && boardClosed ? 'bg-accent-soft' : ''}`}
          >
            <BoardIcon size={20} className="shrink-0" strokeWidth={1.9} />
            <span className="flex-1">{GROUP_LABEL.board}</span>
            <ChevronDown size={16} className={`shrink-0 text-ink-faint transition-transform duration-200 ${boardClosed ? '-rotate-90' : ''}`} />
          </button>
          {!boardClosed && (
            <ul className="ml-[22px] mt-0.5 space-y-px border-l border-line pl-2">
              {board.map((item) => {
                const active = isNavActive(item, pathname)
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={`block rounded-lg px-3 py-2 text-[14.5px] font-semibold transition-colors ${
                        active ? 'bg-accent-soft text-accent-text' : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </nav>
  )
}
