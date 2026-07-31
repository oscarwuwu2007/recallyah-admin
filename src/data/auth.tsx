// ─────────────────────────────────────────────────────────────────────────────
// CONTEXTO DE AUTENTICACIÓN
// El token vive SOLO en memoria (useState), a propósito: esto es un backoffice
// que puede otorgar/quitar Pro, y no queremos que el JWT quede escrito en
// localStorage/sessionStorage (persiste entre pestañas, lo lee cualquier script
// inyectado, sobrevive a que alguien más use el mismo navegador). El costo es
// que un refresh de página cierra la sesión — aceptable acá.
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as api from '../lib/api'
import type { PublicUser } from '../lib/types'

interface AuthState {
  token: string | null
  user: PublicUser | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<PublicUser | null>(null)

  const login = useCallback(async (email: string, password: string) => {
    const { token: t, ...publicUser } = await api.login(email, password)
    setToken(t)
    setUser(publicUser)
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo<AuthState>(
    () => ({ token, user, isAuthenticated: Boolean(token), login, logout }),
    [token, user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
