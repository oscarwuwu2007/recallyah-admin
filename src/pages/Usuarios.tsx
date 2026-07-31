import { useState } from 'react'
import { LoaderCircle, Search, ShieldCheck, ShieldOff } from 'lucide-react'
import { useAuth } from '../data/auth'
import * as api from '../lib/api'
import { ApiError } from '../lib/api'
import GrantProModal from '../components/GrantProModal'
import type { SubscriptionSummary, UserProfileSummary, UserSubscriptionStatus } from '../lib/types'

function formatFecha(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('es-CR', { dateStyle: 'medium', timeStyle: 'short' })
}

// lastActivity es "YYYY-MM-DD" (día, sin hora) — se formatea aparte para no
// arrastrar una hora que el backend nunca mandó.
function formatDia(day: string | null): string {
  if (!day) return '—'
  return new Date(`${day}T00:00:00`).toLocaleDateString('es-CR', { dateStyle: 'medium' })
}

const SOURCE_LABEL: Record<SubscriptionSummary['source'], string> = {
  apple: 'Apple',
  google: 'Google',
  manual: 'Manual (backoffice)',
}

// Por qué el botón "Quitar Pro" está deshabilitado en cada caso — el backend
// aplica exactamente esta misma regla (ver admin-billing.service.ts), esto es
// solo para no dejar clickear algo que el servidor va a rechazar igual.
function motivoBloqueoRevoke(status: UserSubscriptionStatus): string | null {
  if (!status.isPro) return 'Esta cuenta no tiene Pro activo'
  const actual = status.subscriptions[0]
  if (!actual) {
    return 'Este Pro no tiene una suscripción registrada (se asignó por fuera del backoffice); no se puede revocar desde acá'
  }
  if (actual.source !== 'manual') {
    return 'No se puede revocar una compra de Apple/Google'
  }
  return null
}

export default function Usuarios() {
  const { token, user, logout } = useAuth()
  const [query, setQuery] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [buscarError, setBuscarError] = useState('')
  const [perfil, setPerfil] = useState<UserProfileSummary | null>(null)
  const [perfilError, setPerfilError] = useState('')
  const [resultado, setResultado] = useState<UserSubscriptionStatus | null>(null)
  const [subError, setSubError] = useState('')
  const [accionError, setAccionError] = useState('')
  const [revocando, setRevocando] = useState(false)
  const [modalAbierto, setModalAbierto] = useState(false)

  async function buscar(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (!q || buscando || !token) return
    setBuscando(true)
    setBuscarError('')
    setPerfilError('')
    setSubError('')
    setAccionError('')
    setPerfil(null)
    setResultado(null)

    // Los dos endpoints piden roles distintos (profile: admin:read, subscription:
    // admin:billing) — allSettled para que a un admin con un solo rol no le
    // desaparezca TODA la vista porque el otro llamado dio 403.
    const [perfilRes, subRes] = await Promise.allSettled([
      api.getProfile(token, q),
      api.getSubscription(token, q),
    ])

    if (perfilRes.status === 'fulfilled') setPerfil(perfilRes.value)
    else setPerfilError(perfilRes.reason instanceof ApiError ? perfilRes.reason.message : 'Algo salió mal')

    if (subRes.status === 'fulfilled') setResultado(subRes.value)
    else setSubError(subRes.reason instanceof ApiError ? subRes.reason.message : 'Algo salió mal')

    if (perfilRes.status === 'rejected' && subRes.status === 'rejected') {
      setBuscarError(
        perfilRes.reason instanceof ApiError ? perfilRes.reason.message : 'Algo salió mal',
      )
    }
    setBuscando(false)
  }

  async function darPro(durationDays: number, reason: string) {
    if (!token || !resultado) return
    setResultado(await api.grantPro(token, resultado.userId, durationDays, reason))
  }

  async function quitarPro() {
    if (!token || !resultado || revocando) return
    if (!window.confirm(`¿Quitar Pro a ${resultado.email}? Queda registrado en la auditoría.`)) {
      return
    }
    setRevocando(true)
    setAccionError('')
    try {
      setResultado(await api.revokePro(token, resultado.userId))
    } catch (err) {
      setAccionError(err instanceof ApiError ? err.message : 'Algo salió mal')
    } finally {
      setRevocando(false)
    }
  }

  const bloqueoRevoke = resultado ? motivoBloqueoRevoke(resultado) : null
  // El header (email/id/badge Pro) sale de lo que sea que haya llegado.
  const identidad = resultado ?? perfil

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900">Recalia · Admin</h1>
          <p className="text-sm text-neutral-500">{user?.email}</p>
        </div>
        <button onClick={logout} className="btn-ghost px-3 py-1.5 text-sm">
          Salir
        </button>
      </header>

      <form onSubmit={buscar} className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Email o ID de usuario"
            autoFocus
            spellCheck={false}
            className="input-base pl-9"
          />
        </div>
        <button
          type="submit"
          disabled={!query.trim() || buscando}
          className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
        >
          {buscando ? <LoaderCircle size={16} className="animate-spin" /> : 'Buscar'}
        </button>
      </form>

      <div className="mt-2 min-h-5">
        {buscarError && <span className="text-sm font-medium text-red-600">{buscarError}</span>}
      </div>

      {identidad && (
        <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-medium text-neutral-900">{identidad.email}</p>
              <p className="mt-0.5 font-mono text-xs text-neutral-400">{identidad.userId}</p>
            </div>
            {resultado && (
              <span
                className={
                  'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ' +
                  (resultado.isPro
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-neutral-100 text-neutral-500')
                }
              >
                {resultado.isPro ? <ShieldCheck size={14} /> : <ShieldOff size={14} />}
                {resultado.isPro ? 'Pro' : 'Free'}
              </span>
            )}
          </div>

          {/* Perfil */}
          <div className="mt-4 border-t border-neutral-100 pt-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-400">
              Perfil
            </p>
            {perfilError ? (
              <p className="text-sm text-red-600">{perfilError}</p>
            ) : perfil ? (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-neutral-400">Nombre</dt>
                  <dd className="text-neutral-800">{perfil.name ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Registrado</dt>
                  <dd className="tnum text-neutral-800">{formatFecha(perfil.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Racha</dt>
                  <dd className="tnum text-neutral-800">{perfil.streak} días</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Coins</dt>
                  <dd className="tnum text-neutral-800">
                    {perfil.coins.geckcoin} geckcoin · {perfil.coins.gcoin} gcoin
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Eventos activos</dt>
                  <dd className="tnum text-neutral-800">{perfil.activeItems}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Última actividad</dt>
                  <dd className="tnum text-neutral-800">{formatDia(perfil.lastActivity)}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-neutral-400">Cargando…</p>
            )}
          </div>

          {/* Suscripciones */}
          <div className="mt-4 border-t border-neutral-100 pt-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-400">
              Suscripciones
            </p>
            {subError ? (
              <p className="text-sm text-red-600">{subError}</p>
            ) : resultado ? (
              resultado.subscriptions.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  Sin registro de suscripción
                  {resultado.proSource === 'grant' ? ' (Pro asignado por fuera del backoffice)' : ''}.
                </p>
              ) : (
                <ul className="space-y-2">
                  {resultado.subscriptions.map((s) => (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-neutral-50 px-3 py-2 text-sm"
                    >
                      <span className="font-medium text-neutral-800">{SOURCE_LABEL[s.source]}</span>
                      <span className="text-neutral-500">{s.status}</span>
                      <span className="tnum text-neutral-500">vence: {formatFecha(s.expiresAt)}</span>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <p className="text-sm text-neutral-400">Cargando…</p>
            )}
          </div>

          {resultado && (
            <>
              <div className="mt-2 min-h-5">
                {accionError && <span className="text-sm font-medium text-red-600">{accionError}</span>}
              </div>

              <div className="mt-3 flex justify-end gap-2">
                <button
                  onClick={() => setModalAbierto(true)}
                  className="btn-primary px-4 py-2 text-sm"
                >
                  Dar Pro
                </button>
                <button
                  onClick={quitarPro}
                  disabled={Boolean(bloqueoRevoke) || revocando}
                  title={bloqueoRevoke ?? undefined}
                  className="btn-danger flex items-center gap-2 px-4 py-2 text-sm"
                >
                  {revocando && <LoaderCircle size={16} className="animate-spin" />}
                  Quitar Pro
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {resultado && (
        <GrantProModal
          open={modalAbierto}
          onClose={() => setModalAbierto(false)}
          onSubmit={darPro}
          email={resultado.email}
        />
      )}
    </div>
  )
}
