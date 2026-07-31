// Espejo de lo que devuelve el backend (backend/src/modules/admin/application/
// admin-billing.service.ts). Si el backend cambia esta forma, hay que
// actualizar esto a mano — no hay generación automática de tipos todavía.

export interface PublicUser {
  id: string
  email: string
  name: string | null
  emailVerified: boolean
  isPro: boolean
  aiConsent: boolean
}

export type SubscriptionSource = 'apple' | 'google' | 'manual'

export interface SubscriptionSummary {
  id: string
  source: SubscriptionSource
  platform: string
  status: string
  expiresAt: string | null
  autoRenewing: boolean
  updatedAt: string
}

export interface UserSubscriptionStatus {
  userId: string
  email: string
  isPro: boolean
  proSource: string | null
  subscriptions: SubscriptionSummary[]
}

export type CoinCurrency = 'geckcoin' | 'gcoin'

export interface CoinBalances {
  geckcoin: number
  gcoin: number
}

export interface UserProfileSummary {
  userId: string
  email: string
  name: string | null
  createdAt: string
  streak: number
  coins: CoinBalances
  activeItems: number
  /** "YYYY-MM-DD" del último día con actividad, o null si nunca abrió la app. */
  lastActivity: string | null
}

// Espejo de admin-geckos.service.ts (GeckoStatus). Los "geckos" son los
// personajes de racha del juego (princesa/mago/ninja) — no hay otro tipo de
// personaje en el dominio.
export type GeckoType = 'princesa' | 'mago' | 'ninja'
export type GeckoSource = 'purchase' | 'manual'

export interface GeckoStatus {
  type: GeckoType
  owned: boolean
  /** null = no está en la DB. Puede estar desbloqueado por racha en el
   *  cliente igual — el servidor no lo sabe (ver admin-geckos.service.ts). */
  source: GeckoSource | null
  paidAmount: number | null
  paidIn: 'geckcoin' | 'gcoin' | null
  createdAt: string | null
}

// Espejo de admin-pet.service.ts (PetPhaseStatus). `fase` es 0 (huevo) o 1-3
// dentro del gecko actual; `puntos` es lo que persiste pet_states.
export interface PetPhaseStatus {
  eclosionado: boolean
  tipo: GeckoType | null
  fase: number
  puntos: number
}
