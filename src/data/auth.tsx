// ─────────────────────────────────────────────────────────────────────────────
// CONTEXTO DE AUTENTICACIÓN
// El token vive SOLO en memoria (useState), a propósito: esto es un backoffice
// que puede otorgar/quitar Pro, y no queremos que el JWT quede escrito en
// localStorage/sessionStorage (persiste entre pestañas, lo lee cualquier script
// inyectado, sobrevive a que alguien más use el mismo navegador). El costo es
// que un refresh de página cierra la sesión — aceptable acá.
// ACTUALIZACIÓN: por pedido del dueño, la sesión ahora se recuerda en
// localStorage para que un refresh no la cierre (se borra al cerrar sesión o
// si el backend responde 401).
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as api from '../lib/api'
import type { PublicUser } from '../lib/types'
import type { AdminAccess } from '../lib/api'

interface AuthState {
  token: string | null
  user: PublicUser | null
  isAuthenticated: boolean
  /** Qué puede ver esta cuenta (null = aún cargando). Un encargado regional no ve ingresos de Recallyah. */
  access: AdminAccess | null
  isOwner: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const STORAGE_KEY = 'recallyah-admin-session'
const ACTIVITY_KEY = 'recallyah-admin-last-activity'
// Tras este rato sin tocar el panel, la sesión se cierra (también al volver a abrirlo).
const IDLE_MS = 30 * 60 * 1000

function loadSession(): { token: string; user: PublicUser } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const last = Number(localStorage.getItem(ACTIVITY_KEY) ?? 0)
    if (Date.now() - last > IDLE_MS) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [saved] = useState(loadSession)
  const [token, setToken] = useState<string | null>(saved?.token ?? null)
  const [user, setUser] = useState<PublicUser | null>(saved?.user ?? null)
  const [access, setAccess] = useState<AdminAccess | null>(null)

  useEffect(() => {
    if (!token) {
      setAccess(null)
      return
    }
    api.getMe(token).then(setAccess, (e) => {
      // Sesión guardada de una cuenta que ya no tiene acceso (la sacaron de la lista): se cierra.
      if (e instanceof api.ApiError && e.status === 403) {
        setToken(null)
        setUser(null)
        try {
          localStorage.removeItem(STORAGE_KEY)
        } catch {
          /* nada que borrar */
        }
      }
      setAccess({ roles: [], region: null })
    })
  }, [token])

  const login = useCallback(async (email: string, password: string) => {
    const { token: t, ...publicUser } = await api.login(email, password)
    // Solo entran las cuentas con rol de admin (los correos autorizados en el servidor). Una cuenta
    // común de la app se rechaza acá, antes de mostrar el panel.
    const me = await api.getMe(t).catch(() => null)
    if (!me || me.roles.length === 0) throw new Error('Esta cuenta no tiene acceso a Recallyah Admin.')
    setAccess(me)
    setToken(t)
    setUser(publicUser)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: t, user: publicUser }))
      localStorage.setItem(ACTIVITY_KEY, String(Date.now()))
    } catch {
      /* sin almacenamiento: la sesión dura hasta el refresh */
    }
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* nada que borrar */
    }
  }, [])

  // Marca actividad (máx. 1 vez cada 15 s) y cierra la sesión si pasa IDLE_MS sin ella.
  useEffect(() => {
    if (!token) return
    let lastWrite = 0
    const touch = () => {
      const now = Date.now()
      if (now - lastWrite < 15_000) return
      lastWrite = now
      try {
        localStorage.setItem(ACTIVITY_KEY, String(now))
      } catch {
        /* sin almacenamiento */
      }
    }
    const events = ['pointerdown', 'keydown', 'scroll', 'visibilitychange'] as const
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }))
    const timer = window.setInterval(() => {
      let last = 0
      try {
        last = Number(localStorage.getItem(ACTIVITY_KEY) ?? 0)
      } catch {
        /* sin almacenamiento */
      }
      if (last && Date.now() - last > IDLE_MS) logout()
    }, 30_000)
    return () => {
      events.forEach((e) => window.removeEventListener(e, touch))
      window.clearInterval(timer)
    }
  }, [token, logout])

  const value = useMemo<AuthState>(
    () => ({ token, user, isAuthenticated: Boolean(token), access, isOwner: Boolean(access?.roles.includes('admin:owner')), login, logout }),
    [token, user, access, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
