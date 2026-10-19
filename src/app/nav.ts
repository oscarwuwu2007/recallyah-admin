import type { LucideIcon } from 'lucide-react'
import { BarChart3, Dumbbell, Home, ScrollText, Settings, Users } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Rutas que también dejan este item marcado (las pestañas de Métricas). */
  also?: string[]
}

// Menú corto: solo lo que se usa. Las analíticas viven juntas en "Métricas"
// (con pestañas), y lo que aún no tiene datos (IA, Sistema, Flags) no se muestra.
export const NAV: NavItem[] = [
  { to: '/overview', label: 'Inicio', icon: Home },
  { to: '/users', label: 'Usuarios', icon: Users },
  { to: '/gyms', label: 'Gimnasios', icon: Dumbbell },
  { to: '/analytics', label: 'Métricas', icon: BarChart3, also: ['/engagement', '/monetization', '/gcoins'] },
  { to: '/audit-log', label: 'Registro', icon: ScrollText },
  { to: '/settings', label: 'Ajustes', icon: Settings },
]

export const isNavActive = (item: NavItem, pathname: string) =>
  [item.to, ...(item.also ?? [])].some((p) => pathname === p || pathname.startsWith(p + '/'))
