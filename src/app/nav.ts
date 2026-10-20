import type { LucideIcon } from 'lucide-react'
import { Smartphone, Dumbbell, BarChart3, BookOpen, Building2, LayoutDashboard, Network, Tags, UserCog, Wallet, ClipboardList, Home, ScrollText, Settings, Users } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Rutas que también dejan este item marcado (las pestañas de Métricas). */
  also?: string[]
  /** Solo dueños de Recallyah (no encargados regionales). */
  ownerOnly?: boolean
  /** Bloque del menú: la app de Recallyah o el panel de gimnasios (Recallyah Board). */
  group: 'app' | 'board'
}

/** Las carpetas grandes llevan icono; sus secciones no. */
export const GROUP_ICON = { app: Smartphone, board: Dumbbell } as const

export const GROUP_LABEL = { app: 'Recallyah', board: 'Recallyah Board' } as const

// Menú corto: solo lo que se usa; lo que aún no tiene datos (IA, Sistema, Flags) no se muestra.
export const NAV: NavItem[] = [
  { to: '/overview', label: 'Inicio', icon: Home, group: 'app' },
  { to: '/users', label: 'Usuarios', icon: Users, group: 'app' },
  { to: '/metricas', label: 'Métricas', icon: BarChart3, group: 'app' },
  { to: '/libro', label: 'Libro', icon: BookOpen, ownerOnly: true, group: 'app' },
  { to: '/audit-log', label: 'Registro', icon: ScrollText, ownerOnly: true, group: 'app' },
  { to: '/settings', label: 'Ajustes', icon: Settings, group: 'app' },
  { to: '/gyms/resumen', label: 'Resumen', icon: LayoutDashboard, group: 'board' },
  { to: '/seguimiento', label: 'Seguimiento', icon: ClipboardList, group: 'board' },
  { to: '/gyms/negocios', label: 'Negocios', icon: Building2, group: 'board' },
  { to: '/gyms/duenos', label: 'Dueños y cadenas', icon: Network, group: 'board' },
  { to: '/gyms/equipo', label: 'Encargados', icon: UserCog, group: 'board' },
  { to: '/gyms/planes', label: 'Planes y precios', icon: Tags, ownerOnly: true, group: 'board' },
  { to: '/gyms/cobros', label: 'Cobros', icon: Wallet, ownerOnly: true, group: 'board' },
]

export const isNavActive = (item: NavItem, pathname: string) =>
  [item.to, ...(item.also ?? [])].some((p) => pathname === p || pathname.startsWith(p + '/'))

export const navFor = (isOwner: boolean) => NAV.filter((i) => isOwner || !i.ownerOnly)
