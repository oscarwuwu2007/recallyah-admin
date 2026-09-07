// Cómo se muestra cada acción del registro de auditoría. El backend guarda la
// acción como string ('pro.grant'…) y un metadata JSON libre.

interface ActionMeta {
  label: string
  /** Tono del badge. */
  tone: 'accent' | 'done' | 'danger' | 'warning' | 'neutral'
}

// Solo dos tonos semánticos (otorgar = verde tenue, revocar = rojo tenue); el
// resto neutro. Menos color = más legible.
const ACTIONS: Record<string, ActionMeta> = {
  'pro.grant': { label: 'Pro otorgado', tone: 'done' },
  'pro.revoke': { label: 'Pro revocado', tone: 'danger' },
  'gecko.grant': { label: 'Personaje otorgado', tone: 'done' },
  'gecko.revoke': { label: 'Personaje revocado', tone: 'danger' },
  'pet.set-phase': { label: 'Fase de mascota', tone: 'neutral' },
  'coins.adjust': { label: 'Ajuste de monedas', tone: 'neutral' },
}

export function actionLabel(action: string): string {
  return ACTIONS[action]?.label ?? action
}

export function actionBadgeClass(action: string): string {
  const tone = ACTIONS[action]?.tone ?? 'neutral'
  return `badge badge-${tone}`
}

export const KNOWN_ACTIONS = Object.keys(ACTIONS)

// Resumen legible de metadata para la columna "Details". `reason` es lo
// importante y va primero; el resto de claves conocidas se listan compactas.
export function metaSummary(metadata: Record<string, unknown> | null): {
  reason: string | null
  facts: string[]
} {
  if (!metadata) return { reason: null, facts: [] }
  const reason = typeof metadata.reason === 'string' ? metadata.reason : null

  const facts: string[] = []
  const push = (k: string, label: string) => {
    const v = metadata[k]
    if (v !== undefined && v !== null && v !== '') facts.push(`${label}: ${String(v)}`)
  }
  push('durationDays', 'días')
  push('type', 'personaje')
  push('tipo', 'personaje')
  push('fase', 'fase')
  push('puntos', 'puntos')
  push('currency', 'moneda')
  push('delta', 'delta')
  if (metadata.expiresAt) {
    facts.push(`vence: ${new Date(String(metadata.expiresAt)).toLocaleDateString('es-CR')}`)
  }

  return { reason, facts }
}
