import type { GeckoStatus, UserSubscriptionStatus } from '../../lib/types'

// Por qué "Quitar Pro" está deshabilitado. El backend aplica exactamente esta
// regla (admin-billing.service.ts); esto solo evita clickear algo que el
// servidor va a rechazar igual.
export function proRevokeBlock(status: UserSubscriptionStatus): string | null {
  if (!status.isPro) return 'Esta cuenta no tiene Pro activo'
  const actual = status.subscriptions[0]
  if (!actual) {
    return 'Este Pro no tiene suscripción registrada (se asignó por fuera del backoffice); no se puede revocar desde acá'
  }
  if (actual.source !== 'manual') return 'No se puede revocar una compra de Apple/Google'
  return null
}

// Ídem para geckos: el backend solo revoca source='manual'.
export function geckoRevokeBlock(g: GeckoStatus): string | null {
  if (!g.owned) return 'No está registrado en el servidor'
  if (g.source === 'chest') return 'Salió de un cofre; no se puede revocar desde el backoffice'
  if (g.source !== 'manual') return 'Se compró con monedas; no se puede revocar desde el backoffice'
  return null
}

export function comoConsiguioGecko(g: GeckoStatus): string {
  if (g.source === 'purchase') return `Comprado (${g.paidAmount} ${g.paidIn})`
  if (g.source === 'manual') return 'Otorgado manual (backoffice)'
  if (g.source === 'chest') return 'Ganado en un cofre'
  return 'Sin registrar (puede estar desbloqueado por racha en la app)'
}
