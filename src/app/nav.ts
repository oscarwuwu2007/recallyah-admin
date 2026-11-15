import type { LucideIcon } from 'lucide-react'
import { Smartphone, BarChart3, BookOpen, Building2, Home, ScrollText, Settings, Users } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  also?: string[]
  ownerOnly?: boolean
  group: 'app'
}

export const GROUP_ICON = { app: Smartphone } as const

export const GROUP_LABEL = { app: 'Recallyah' } as const

export const NAV: NavItem[] = [
  { to: '/overview', label: 'Inicio', icon: Home, group: 'app' },
  { to: '/users', label: 'Usuarios', icon: Users, group: 'app' },
  { to: '/gyms/negocios', label: 'Gimnasios', icon: Building2, also: ['/gyms'], group: 'app' },
  { to: '/metricas', label: 'Métricas', icon: BarChart3, group: 'app' },
  { to: '/libro', label: 'Libro', icon: BookOpen, ownerOnly: true, group: 'app' },
  { to: '/audit-log', label: 'Registro', icon: ScrollText, ownerOnly: true, group: 'app' },
  { to: '/settings', label: 'Ajustes', icon: Settings, group: 'app' },
]

export const isNavActive = (item: NavItem, pathname: string) =>
  [item.to, ...(item.also ?? [])].some((p) => pathname === p || pathname.startsWith(p + '/'))

export const navFor = (isOwner: boolean) => NAV.filter((i) => isOwner || !i.ownerOnly)
