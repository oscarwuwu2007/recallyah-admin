// Tipos + llamadas del módulo de métricas del backoffice
// (backend: modules/admin/application/admin-metrics.service.ts).
import { request } from './api'

export interface MetricsSummary {
  users: { total: number; new3d: number; new7d: number; new30d: number }
  active: { today: number; last7d: number; last30d: number }
  pro: { total: number; paid: number; granted: number }
  streaks: { active3plus: number; active7plus: number; active30plus: number }
  content: { habits: number; completions: number; notes: number }
  subscriptionsActive: number
}

export interface GrowthSeries {
  days: number
  series: { date: string; signups: number; activeUsers: number }[]
}

export interface Subscriber {
  email: string | null
  source: 'apple' | 'google' | 'manual'
  productId: string
  status: string
  autoRenewing: boolean
  since: string
  expiresAt: string | null
  active: boolean
}

export interface Monetization {
  users: {
    total: number
    free: number
    pro: number
    paidPro: number
    grantedPro: number
    conversionPct: number
    paidConversionPct: number
  }
  subscriptionsBySource: { apple: number; google: number; manual: number }
  regalados: { panel: number; gym: number }
  subscribers: Subscriber[]
  revenue: {
    currency: string
    proPriceUsd: number
    commissionPct: number
    activePaidSubs: number
    mrrGross: number
    mrrNet: number
    iapGcoinGross: number
    iapGcoinNet: number
    lifetimeProGrossEstimate: number
    lifetimeProNetEstimate: number
    totalNetEstimate: number
    note: string
  }
}

export interface LedgerRow {
  currency: 'geckcoin' | 'gcoin'
  delta: number
  reason: string
  createdAt: string
}

export interface Economy {
  circulation: { geckcoin: number; gcoin: number }
  totalIssued: { geckcoin: number; gcoin: number }
  totalSpent: { geckcoin: number; gcoin: number }
  byReason: {
    reason: string
    currency: 'geckcoin' | 'gcoin'
    credited: number
    debited: number
    count: number
  }[]
  recent: LedgerRow[]
}

export interface Engagement {
  users: number
  habitsCreated: number
  habitsCompleted: number
  avgStreak: number
  maxStreak: number
  usersWith3plus: number
  usersWith7plus: number
  usersWith30plus: number
  avgHabitsPerUser: number
  streakBuckets: { label: string; count: number }[]
}

export const getSummary = (token: string) =>
  request<MetricsSummary>('/admin/metrics/summary', { token })

export const getGrowth = (token: string, days: number) =>
  request<GrowthSeries>(`/admin/metrics/growth?days=${days}`, { token })

export const getMonetization = (token: string) =>
  request<Monetization>('/admin/metrics/monetization', { token })

export const getEconomy = (token: string) =>
  request<Economy>('/admin/metrics/economy', { token })

export const getEngagement = (token: string) =>
  request<Engagement>('/admin/metrics/engagement', { token })

export interface Inicio {
  from: string
  to: string
  active: { today: number; last7d: number; last30d: number }
  range: {
    newUsers: number
    activeUsers: number
    completions: number
    completionsPerActiveUser: number
    usersWhoCompleted: number
  }
  habits: { avgPerUser: number; avgPerUserWithHabits: number; usersWithHabits: number }
  overLimit: {
    freeUsers: number
    any: number
    routines: number
    habits: number
    events: number
    limits: { routine: number; habit: number; event: number }
  }
}

export const getInicio = (token: string, from: string, to: string) =>
  request<Inicio>(`/admin/metrics/inicio?from=${from}&to=${to}`, { token })
