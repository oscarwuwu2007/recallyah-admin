import type {
  AuditLogPage,
  CoinBalances,
  CoinCurrency,
  GeckoStatus,
  GeckoType,
  PetPhaseStatus,
  PublicUser,
  UserProfileSummary,
  UserSubscriptionStatus,
} from './types'

// Base del API, INCLUYENDO /api (mismo criterio que el resto de frontends de
// Recallyah: ver recallyah/frontend/src/data/http.ts). Sin VITE_API_URL cae a
// relativo — solo funciona si este panel se sirve del mismo origen del backend.
const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '/api').replace(
  /\/+$/,
  '',
)

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function messageOf(data: unknown): string {
  if (data && typeof data === 'object' && 'message' in data) {
    const m = (data as { message: unknown }).message
    if (Array.isArray(m)) return m.join(', ')
    if (typeof m === 'string') return m
  }
  return 'Error de red'
}

export async function request<T>(
  path: string,
  options: { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown; token?: string | null } = {},
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (options.token) headers.Authorization = `Bearer ${options.token}`

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    // fetch solo rechaza por red/CORS, nunca por status HTTP.
    throw new ApiError(0, 'No se pudo conectar con el backend')
  }

  const text = await res.text()
  const data: unknown = text ? JSON.parse(text) : null
  if (res.status === 401 && options.token) {
    // Token vencido: se limpia la sesión guardada y se vuelve al login.
    try {
      localStorage.removeItem('recallyah-admin-session')
    } catch {
      /* nada */
    }
    window.location.reload()
  }
  if (!res.ok) throw new ApiError(res.status, messageOf(data))
  return data as T
}

/**
 * POST /auth/login con X-Auth-Mode: token — el backend, por defecto, deja el
 * JWT SOLO en una cookie httpOnly (pensado para el mismo origen). Este panel
 * vive en otro origen (Vercel) y guarda el token en memoria, no en cookie ni
 * en localStorage, así que pedimos el mismo modo que usa el cliente nativo
 * para que el token viaje también en el body de la respuesta.
 */
export async function login(email: string, password: string): Promise<PublicUser & { token: string }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Auth-Mode': 'token',
  }
  let res: Response
  try {
    res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ email, password }),
    })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el backend')
  }
  const text = await res.text()
  const data: unknown = text ? JSON.parse(text) : null
  if (!res.ok) {
    if (res.status === 401) throw new ApiError(401, 'Correo o contraseña incorrectos')
    throw new ApiError(res.status, messageOf(data))
  }
  return data as PublicUser & { token: string }
}

// ── Lista de usuarios (búsqueda inteligente + tabla) ────────────────────────
export interface UserListRow {
  id: string
  email: string
  name: string | null
  createdAt: string
  isPro: boolean
  proSource: string | null
  platform: string | null
  lastActivity: string | null
  streak: number
  activeItems: number
}
export interface UserListPage {
  users: UserListRow[]
  total: number
  page: number
  limit: number
  pages: number
}
export type UserPlanFilter = '' | 'free' | 'pro' | 'pro_paid' | 'pro_granted'
export type UserSort = 'joined' | 'lastActive' | 'streak' | 'email'

export function getUserList(
  token: string,
  params: { q?: string; plan?: UserPlanFilter; sort?: UserSort; order?: 'asc' | 'desc'; page?: number; limit?: number } = {},
): Promise<UserListPage> {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') qs.set(k, String(v))
  const s = qs.toString()
  return request(`/admin/users${s ? `?${s}` : ''}`, { token })
}

// idOrEmail: el backend acepta el id real o el email en esta ruta (ver
// admin-billing.service.ts: findUserByIdOrEmail). grant/revoke, en cambio,
// exigen el id ya resuelto (viene en la respuesta de acá, en `userId`).
export function getSubscription(token: string, idOrEmail: string): Promise<UserSubscriptionStatus> {
  return request(`/admin/users/${encodeURIComponent(idOrEmail)}/subscription`, { token })
}

// Perfil de solo lectura (admin:read): streak, coins, #activos, última
// actividad. Mismo criterio de id-o-email que /subscription.
export function getProfile(token: string, idOrEmail: string): Promise<UserProfileSummary> {
  return request(`/admin/users/${encodeURIComponent(idOrEmail)}/profile`, { token })
}

export function grantPro(
  token: string,
  userId: string,
  durationDays: number,
  reason: string,
): Promise<UserSubscriptionStatus> {
  return request(`/admin/users/${encodeURIComponent(userId)}/grant-pro`, {
    method: 'POST',
    token,
    body: { durationDays, reason },
  })
}

export function revokePro(
  token: string,
  userId: string,
  reason?: string,
): Promise<UserSubscriptionStatus> {
  return request(`/admin/users/${encodeURIComponent(userId)}/revoke-pro`, {
    method: 'POST',
    token,
    body: reason ? { reason } : {},
  })
}

// Mismo criterio de id-o-email que /subscription y /profile.
export function getGeckos(token: string, idOrEmail: string): Promise<GeckoStatus[]> {
  return request(`/admin/users/${encodeURIComponent(idOrEmail)}/geckos`, { token })
}

export function grantGecko(
  token: string,
  userId: string,
  type: GeckoType,
  reason: string,
): Promise<GeckoStatus[]> {
  return request(`/admin/users/${encodeURIComponent(userId)}/grant-gecko`, {
    method: 'POST',
    token,
    body: { type, reason },
  })
}

export function revokeGecko(
  token: string,
  userId: string,
  type: GeckoType,
  reason?: string,
): Promise<GeckoStatus[]> {
  return request(`/admin/users/${encodeURIComponent(userId)}/revoke-gecko`, {
    method: 'POST',
    token,
    body: reason ? { type, reason } : { type },
  })
}

// Mismo criterio de id-o-email que /subscription, /profile y /geckos.
export function getPet(token: string, idOrEmail: string): Promise<PetPhaseStatus> {
  return request(`/admin/users/${encodeURIComponent(idOrEmail)}/pet`, { token })
}

export function setPetPhase(
  token: string,
  userId: string,
  fase: 1 | 2 | 3,
  reason: string,
  tipo?: GeckoType,
): Promise<PetPhaseStatus> {
  return request(`/admin/users/${encodeURIComponent(userId)}/set-pet-phase`, {
    method: 'POST',
    token,
    body: tipo ? { fase, reason, tipo } : { fase, reason },
  })
}

// Registro de auditoría del backoffice (admin:read). Del más reciente al más
// antiguo. `targetUserId` filtra por la cuenta afectada (tab Audit Log de la
// ficha); sin filtros es la vista global de System.
export function getAuditLog(
  token: string,
  params: {
    targetUserId?: string
    adminId?: string
    action?: string
    limit?: number
    offset?: number
  } = {},
): Promise<AuditLogPage> {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v))
  }
  const q = qs.toString()
  return request(`/admin/audit-log${q ? `?${q}` : ''}`, { token })
}

// Recarga (delta positivo) o descuenta (negativo) geckcoin/gcoin.
export function adjustCoins(
  token: string,
  userId: string,
  currency: CoinCurrency,
  delta: number,
  reason: string,
): Promise<CoinBalances> {
  return request(`/admin/users/${encodeURIComponent(userId)}/adjust-coins`, {
    method: 'POST',
    token,
    body: { currency, delta, reason },
  })
}

// ── Gimnasios (seguimiento y cobro a mano) ──────────────────────────────────
export interface GymRow {
  id: string
  name: string
  location: string | null
  country: string
  owner: { name: string | null; phone: string | null; email: string | null }
  activeMembers: number
  staffCount: number
  /** Sedes activas: cada una es un plan a cobrar. */
  branches: number
  setup: { stage: 'registered' | 'configuring' | 'ready'; done: number; total: number }
  billing: {
    stage: 'trial' | 'active' | 'grace' | 'readonly' | 'suspended'
    coveredUntil: string
    overdueDays: number
    daysLeft: number
    paidUntil: string | null
  }
  adminNotes: string | null
  createdAt: string
  disabledAt: string | null
  qrToken: string
}

export function getGyms(token: string): Promise<GymRow[]> {
  return request('/admin/gyms', { token })
}

/** Alta de un negocio nuevo: crea el gym y la cuenta del dueño con correo+contraseña generada (se le pasa a mano). */
export const createGymAdmin = (
  token: string,
  body: { name: string; ownerEmail: string; ownerName?: string; ownerPhone?: string; location?: string; country?: 'CR' | 'MX' },
) =>
  request<{ id: string; name: string; email: string; password: string | null; existingAccount: boolean }>('/admin/gyms', {
    method: 'POST',
    token,
    body,
  })

/** Contraseña temporal nueva para el dueño que aún no ha entrado (se muestra una sola vez). */
export const resetOwnerPasswordAdmin = (token: string, gymId: string) =>
  request<{ email: string; password: string }>(`/admin/gyms/${encodeURIComponent(gymId)}/reset-owner-password`, { method: 'POST', token })

export const rotateGymQrAdmin = (token: string, gymId: string) =>
  request<{ ok: true }>(`/admin/gyms/${encodeURIComponent(gymId)}/rotate-qr`, { method: 'POST', token })

/** Recallyah imprime el QR por el gimnasio: marca el paso de la guía de inicio como hecho. */
export const markGymQrPrintedAdmin = (token: string, gymId: string) =>
  request<{ ok: true }>(`/admin/gyms/${encodeURIComponent(gymId)}/qr-printed`, { method: 'POST', token })

export function setGymBilling(token: string, id: string, body: { paidUntil: string | null; adminNotes: string | null }): Promise<{ ok: true }> {
  return request(`/admin/gyms/${encodeURIComponent(id)}/billing`, { method: 'POST', token, body })
}

// ── Acceso (quién soy y qué puedo ver) ──────────────────────────────────────
export interface AdminAccess {
  roles: string[]
  /** País que administra un encargado regional; null = dueño de Recallyah. */
  region: 'CR' | 'MX' | null
}

export function getMe(token: string): Promise<AdminAccess> {
  return request('/admin/me', { token })
}

// ── Hoja de seguimiento de gimnasios contactados ────────────────────────────
export interface GymLead {
  id: string
  country: 'CR' | 'MX'
  name: string
  city: string | null
  contactName: string | null
  phone: string | null
  email: string | null
  instagram: string | null
  status: 'pending' | 'contacted' | 'replied' | 'demo' | 'signed' | 'rejected'
  contactedAt: string | null
  nextStep: string | null
  notes: string | null
  parentId: string | null
}

export const getGymLeads = (token: string): Promise<GymLead[]> => request('/admin/gym-leads', { token })

export const createGymLead = (token: string, body: Partial<GymLead>): Promise<GymLead> =>
  request('/admin/gym-leads', { method: 'POST', token, body })

export const updateGymLead = (token: string, id: string, body: Partial<GymLead>): Promise<GymLead> =>
  request(`/admin/gym-leads/${encodeURIComponent(id)}`, { method: 'PATCH', token, body })

export const deleteGymLead = (token: string, id: string): Promise<{ ok: true }> =>
  request(`/admin/gym-leads/${encodeURIComponent(id)}`, { method: 'DELETE', token })

// ── Sedes de un gimnasio (sub-gimnasios) ────────────────────────────────────
export interface GymBranchRow {
  id: string
  name: string
  address: string | null
  phone: string | null
  plan: string
  isMain: boolean
  active: boolean
  activeMembers: number
}

export const getGymBranches = (token: string, gymId: string): Promise<GymBranchRow[]> =>
  request(`/admin/gyms/${encodeURIComponent(gymId)}/branches`, { token })

// ── Panel de gimnasios (negocios, planes que se les cobra y cobros) ─────────
export interface PlatformPlan {
  id: string
  code: string
  name: string
  maxMembers: number | null
  /** null = no tiene permiso para ver precios. */
  priceCrcFounder: number | null
  priceMxnFounder: number | null
  priceCrcNormal: number | null
  priceMxnNormal: number | null
  active: boolean
}

export interface BoardBranch {
  id: string
  name: string
  address: string | null
  plan: string
  isMain: boolean
  active: boolean
  activeMembers: number
  price: number | null
}

export interface BoardGym extends GymRow {
  currency: 'CRC' | 'MXN'
  /** Precio founder (early adopter) en vez del normal del plan de cada sede. */
  isFounder: boolean
  manager: { name: string | null; phone: string | null; email: string | null }
  staff: { email: string; name: string | null; role: 'OWNER' | 'MANAGER' | 'TRAINER' }[]
  branchList: BoardBranch[]
  /** Lo que se le cobra al mes (suma de sus sedes activas). null = sin permiso. */
  monthly: number | null
  lastPayment: { amount: number; createdAt: string } | null
  /** De los clientes activos: cuántos tienen además cuenta de Recallyah (usan la app, no solo la lleva el gym). */
  appUsers: number
  /** De los clientes activos: cuántos llevan seguimiento InBody. */
  inbodyMembers: number
}

export interface BoardPayment {
  id: string
  gymId: string
  gymName: string
  amount: number
  currency: string
  months: number
  note: string | null
  newPaidUntil: string
  createdAt: string
  by: string
}

export interface GymBoard {
  plans: PlatformPlan[]
  gyms: BoardGym[]
  money: null | {
    collected: Record<string, number>
    collectedThisMonth: Record<string, number>
    payments: BoardPayment[]
  }
}

const B = '/admin/gym-board'
export const getGymBoard = (token: string): Promise<GymBoard> => request(B, { token })
export const createPlatformPlan = (token: string, body: Partial<PlatformPlan> & { code: string; name: string }) =>
  request<PlatformPlan>(`${B}/plans`, { method: 'POST', token, body })
export const updatePlatformPlan = (token: string, id: string, body: Partial<PlatformPlan>) =>
  request<PlatformPlan>(`${B}/plans/${encodeURIComponent(id)}`, { method: 'PATCH', token, body })
export const deletePlatformPlan = (token: string, id: string) =>
  request<{ ok: true }>(`${B}/plans/${encodeURIComponent(id)}`, { method: 'DELETE', token })
export const setBranchPlanAdmin = (token: string, gymId: string, branchId: string, plan: string) =>
  request<{ ok: true }>(`${B}/${encodeURIComponent(gymId)}/branches/${encodeURIComponent(branchId)}/plan`, { method: 'POST', token, body: { plan } })
export const registerGymPayment = (token: string, gymId: string, body: { months?: number; amount?: number; note?: string }) =>
  request<{ ok: true; amount: number; paidUntil: string }>(`${B}/${encodeURIComponent(gymId)}/payment`, { method: 'POST', token, body })
export const setGymDisabledAdmin = (token: string, gymId: string, disabled: boolean) =>
  request<{ ok: true }>(`/admin/gyms/${encodeURIComponent(gymId)}/${disabled ? 'disable' : 'enable'}`, { method: 'POST', token })
export const setGymFounderAdmin = (token: string, gymId: string, founder: boolean) =>
  request<{ ok: true }>(`/admin/gyms/${encodeURIComponent(gymId)}/founder`, { method: 'POST', token, body: { founder } })

export interface GymSession {
  id: string
  staffName: string | null
  staffEmail: string
  role: 'OWNER' | 'MANAGER' | 'TRAINER'
  ip: string | null
  userAgent: string | null
  createdAt: string
}
export const getGymSessions = (token: string, gymId: string) =>
  request<GymSession[]>(`/admin/gyms/${encodeURIComponent(gymId)}/sessions`, { token })

export interface GymHistoryEvent {
  id: string
  createdAt: string
  source: 'admin' | 'board'
  actorEmail: string
  action: string
  summary: string
}
export const getGymAudit = (token: string, gymId: string) =>
  request<GymHistoryEvent[]>(`/admin/gyms/${encodeURIComponent(gymId)}/audit`, { token })

// Solicitudes de mejora que mandan los gimnasios desde su panel (Perfil → Solicitudes).
export type ImprovementStatus = 'open' | 'read' | 'done'
export interface GymImprovement {
  id: string
  gymId: string
  gymName: string
  country: string
  category: string
  message: string
  status: ImprovementStatus
  authorEmail: string
  createdAt: string
  readAt: string | null
}
export const getGymImprovements = (token: string) =>
  request<GymImprovement[]>('/admin/gyms/improvements', { token })
export const setGymImprovementStatus = (token: string, id: string, status: ImprovementStatus) =>
  request<{ ok: true }>(`/admin/gyms/improvements/${encodeURIComponent(id)}/status`, { method: 'POST', token, body: { status } })
