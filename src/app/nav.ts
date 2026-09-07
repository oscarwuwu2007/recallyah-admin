import type { LucideIcon } from 'lucide-react'
import {
  Bot,
  Coins,
  CreditCard,
  Flag,
  Home,
  LineChart,
  ListChecks,
  ScrollText,
  Server,
  Settings,
  Users,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Color del icono. */
  color?: string
  /** Cabecera de grupo que aparece ANTES de este item. */
  group?: string
  /** Todavía sin datos: se muestra atenuado, agrupado en "Próximamente". */
  soon?: boolean
}

export const NAV: NavItem[] = [
  { to: '/overview', label: 'Panel', icon: Home, color: 'var(--hue-home)' },
  { to: '/users', label: 'Usuarios', icon: Users, color: 'var(--hue-users)' },
  { to: '/audit-log', label: 'Registro', icon: ScrollText, color: 'var(--hue-log)' },

  { to: '/analytics', label: 'Analíticas', icon: LineChart, color: '#2563eb', group: 'Métricas' },
  { to: '/engagement', label: 'Engagement', icon: ListChecks, color: '#0d9488' },
  { to: '/monetization', label: 'Monetización', icon: CreditCard, color: '#15803d' },
  { to: '/gcoins', label: 'GCoins', icon: Coins, color: '#d97706' },

  { to: '/ai', label: 'IA', icon: Bot, group: 'Próximamente', soon: true },
  { to: '/system', label: 'Sistema', icon: Server, soon: true },
  { to: '/flags', label: 'Feature Flags', icon: Flag, soon: true },

  { to: '/settings', label: 'Ajustes', icon: Settings, group: ' ' },
]
