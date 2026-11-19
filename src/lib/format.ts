import type { GeckoType, SubscriptionSummary } from './types'

const LOCALE = 'es-CR'

export function formatFecha(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(LOCALE, { dateStyle: 'medium', timeStyle: 'short' })
}

// "YYYY-MM-DD" (día, sin hora) — se formatea aparte para no arrastrar una hora
// que el backend nunca mandó.
export function formatDia(day: string | null | undefined): string {
  if (!day) return '—'
  // Un ISO completo (createdAt) ya trae hora: no se le pega otra "T00:00:00".
  const d = day.length > 10 ? new Date(day) : new Date(`${day}T00:00:00`)
  return d.toLocaleDateString(LOCALE, { dateStyle: 'medium' })
}

export function formatNum(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—'
  return n.toLocaleString(LOCALE)
}

export const SOURCE_LABEL: Record<SubscriptionSummary['source'], string> = {
  apple: 'Apple',
  google: 'Google',
  manual: 'Manual',
}

export const GECKO_LABEL: Record<GeckoType, string> = {
  princesa: 'Princesa',
  mago: 'Mago',
  ninja: 'Ninja',
}

export const GECKO_TYPES: readonly GeckoType[] = ['princesa', 'mago', 'ninja']
