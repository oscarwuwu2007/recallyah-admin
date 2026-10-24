import type { BoardGym } from '../../lib/api'

export const BILLING: Record<BoardGym['billing']['stage'], { label: string; cls: string }> = {
  trial: { label: 'En prueba', cls: 'badge-accent' },
  active: { label: 'Al día', cls: 'badge-done' },
  grace: { label: 'En gracia', cls: 'badge-warning' },
  readonly: { label: 'Solo lectura', cls: 'badge-danger' },
  suspended: { label: 'Suspendido', cls: 'badge-danger' },
}

export const SETUP: Record<BoardGym['setup']['stage'], { label: string; cls: string }> = {
  registered: { label: 'Sin datos del dueño', cls: 'badge-warning' },
  configuring: { label: 'Configurando', cls: 'badge-accent' },
  ready: { label: 'Listo', cls: 'badge-done' },
}

export const ROLE_LABEL = { OWNER: 'Dueño', MANAGER: 'Encargado', TRAINER: 'Entrenador' } as const

export const COUNTRY = { CR: 'Costa Rica', MX: 'México' } as Record<string, string>

export const fecha = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })

/** Fecha + hora completas: para sesiones y otros eventos que sí importan a qué hora pasaron. */
export const fechaHora = (iso: string) =>
  new Date(iso).toLocaleString('es', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** ₡12.000 / $1.200 MXN */
export function money(n: number | null | undefined, currency: string): string {
  if (n === null || n === undefined) return '—'
  const num = n.toLocaleString('es-CR')
  return currency === 'MXN' ? `$${num} MXN` : `₡${num}`
}

/** Totales por moneda: "₡40.000 · $1.200 MXN". */
export function moneyMap(m: Record<string, number> | undefined): string {
  const parts = Object.entries(m ?? {}).filter(([, v]) => v > 0).map(([c, v]) => money(v, c))
  return parts.length ? parts.join(' · ') : money(0, 'CRC')
}

/** Suma por moneda de una lista. */
export function sumByCurrency<T>(rows: T[], cur: (r: T) => string, val: (r: T) => number | null): Record<string, number> {
  const out: Record<string, number> = {}
  for (const r of rows) out[cur(r)] = (out[cur(r)] ?? 0) + (val(r) ?? 0)
  return out
}

/** Clave del dueño: su correo, si no su teléfono, si no el propio gimnasio. */
export function ownerKey(g: BoardGym): string {
  return (g.owner.email ?? '').trim().toLowerCase() || (g.owner.phone ?? '').replace(/\D/g, '') || `gym:${g.id}`
}

export const waLink = (phone: string | null) => {
  const d = phone?.replace(/\D/g, '')
  return d ? `https://wa.me/${d}` : null
}
