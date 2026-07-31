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
