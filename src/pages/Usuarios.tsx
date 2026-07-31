import { useState } from 'react'
import { LoaderCircle, Search, ShieldCheck, ShieldOff } from 'lucide-react'
import { useAuth } from '../data/auth'
import * as api from '../lib/api'
import { ApiError } from '../lib/api'
import GrantProModal from '../components/GrantProModal'
import GrantGeckoModal from '../components/GrantGeckoModal'
import SetPetPhaseModal from '../components/SetPetPhaseModal'
import AdjustCoinsModal from '../components/AdjustCoinsModal'
import type {
  CoinCurrency,
  GeckoStatus,
  GeckoType,
  PetPhaseStatus,
  SubscriptionSummary,
  UserProfileSummary,
  UserSubscriptionStatus,
} from '../lib/types'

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

const GECKO_LABEL: Record<GeckoType, string> = {
  princesa: 'Princesa',
  mago: 'Mago',
  ninja: 'Ninja',
}

function comoConsiguio(g: GeckoStatus): string {
  if (g.source === 'purchase') return `Comprado (${g.paidAmount} ${g.paidIn})`
  if (g.source === 'manual') return 'Otorgado manual (backoffice)'
  return 'No registrado en el servidor'
}

// Igual que motivoBloqueoRevoke pero para geckos: el backend solo revoca
// source='manual' (ver admin-geckos.service.ts). Un gecko sin fila en el
// servidor puede estar desbloqueado por racha en el cliente, pero acá no hay
// nada que revocar.
function motivoBloqueoRevokeGecko(g: GeckoStatus): string | null {
  if (!g.owned) return 'No está registrado en el servidor'
  if (g.source !== 'manual') return 'Se compró con monedas; no se puede revocar desde el backoffice'
  return null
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
  const [geckos, setGeckos] = useState<GeckoStatus[] | null>(null)
  const [geckosError, setGeckosError] = useState('')
  const [geckoAccionError, setGeckoAccionError] = useState('')
  const [geckoModalTipo, setGeckoModalTipo] = useState<GeckoType | null>(null)
  const [revocandoGecko, setRevocandoGecko] = useState<GeckoType | null>(null)
  const [pet, setPet] = useState<PetPhaseStatus | null>(null)
  const [petError, setPetError] = useState('')
  const [petAccionError, setPetAccionError] = useState('')
  const [faseModal, setFaseModal] = useState<1 | 2 | 3 | null>(null)
  const [personajeSel, setPersonajeSel] = useState<GeckoType>('princesa')
  const [coinsModalAbierto, setCoinsModalAbierto] = useState(false)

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
    setGeckos(null)
    setGeckosError('')
    setGeckoAccionError('')
    setPet(null)
    setPetError('')
    setPetAccionError('')

    // Los endpoints piden roles distintos (profile, geckos y pet: admin:read,
    // subscription: admin:billing) — allSettled para que a un admin con un
    // solo rol no le desaparezca TODA la vista porque otro llamado dio 403.
    const [perfilRes, subRes, geckosRes, petRes] = await Promise.allSettled([
      api.getProfile(token, q),
      api.getSubscription(token, q),
      api.getGeckos(token, q),
      api.getPet(token, q),
    ])

    if (perfilRes.status === 'fulfilled') setPerfil(perfilRes.value)
    else setPerfilError(perfilRes.reason instanceof ApiError ? perfilRes.reason.message : 'Algo salió mal')

    if (subRes.status === 'fulfilled') setResultado(subRes.value)
    else setSubError(subRes.reason instanceof ApiError ? subRes.reason.message : 'Algo salió mal')

    if (geckosRes.status === 'fulfilled') setGeckos(geckosRes.value)
    else setGeckosError(geckosRes.reason instanceof ApiError ? geckosRes.reason.message : 'Algo salió mal')

    if (petRes.status === 'fulfilled') {
      setPet(petRes.value)
      setPersonajeSel(petRes.value.tipo ?? 'princesa')
    } else {
      setPetError(petRes.reason instanceof ApiError ? petRes.reason.message : 'Algo salió mal')
    }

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

  async function darGecko(type: GeckoType, reason: string) {
    if (!token || !resultado) return
    setGeckos(await api.grantGecko(token, resultado.userId, type, reason))
  }

  async function quitarGecko(type: GeckoType) {
    if (!token || !resultado || revocandoGecko) return
    if (
      !window.confirm(
        `¿Quitar ${GECKO_LABEL[type]} a ${resultado.email}? Queda registrado en la auditoría.`,
      )
    ) {
      return
    }
    setRevocandoGecko(type)
    setGeckoAccionError('')
    try {
      setGeckos(await api.revokeGecko(token, resultado.userId, type))
    } catch (err) {
      setGeckoAccionError(err instanceof ApiError ? err.message : 'Algo salió mal')
    } finally {
      setRevocandoGecko(null)
    }
  }

  async function darFase(fase: 1 | 2 | 3, reason: string) {
    if (!token || !resultado) return
    setPetAccionError('')
    setPet(await api.setPetPhase(token, resultado.userId, fase, reason, personajeSel))
  }

  async function ajustarMonedas(currency: CoinCurrency, delta: number, reason: string) {
    if (!token || !resultado) return
    const balances = await api.adjustCoins(token, resultado.userId, currency, delta, reason)
    setPerfil((prev) => (prev ? { ...prev, coins: balances } : prev))
  }

  const bloqueoRevoke = resultado ? motivoBloqueoRevoke(resultado) : null
  // El header (email/id/badge Pro) sale de lo que sea que haya llegado.
  const identidad = resultado ?? perfil

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border-b-[3px] border-accent-deep bg-accent text-sm font-extrabold text-on-accent">
            R
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-ink">Recalia · Admin</h1>
            <p className="text-sm text-ink-soft">{user?.email}</p>
          </div>
        </div>
        <button onClick={logout} className="btn-ghost px-3 py-1.5 text-sm">
          Salir
        </button>
      </header>

      <form onSubmit={buscar} className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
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
          className="btn-primary px-4 py-2 text-sm"
        >
          {buscando ? <LoaderCircle size={16} className="animate-spin" /> : 'Buscar'}
        </button>
      </form>

      <div className="mt-2 min-h-5">
        {buscarError && <span className="text-sm font-semibold text-danger-text">{buscarError}</span>}
      </div>

      {identidad && (
        <div className="panel-card mt-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-ink">{identidad.email}</p>
              <p className="mt-0.5 font-mono text-xs text-ink-faint">{identidad.userId}</p>
            </div>
            {resultado && (
              <span className={`badge shrink-0 ${resultado.isPro ? 'badge-done' : 'badge-neutral'}`}>
                {resultado.isPro ? <ShieldCheck size={14} /> : <ShieldOff size={14} />}
                {resultado.isPro ? 'Pro' : 'Free'}
              </span>
            )}
          </div>

          {/* Perfil */}
          <div className="mt-4 border-t border-line pt-4">
            <p className="eyebrow mb-2">Perfil</p>
            {perfilError ? (
              <p className="text-sm font-semibold text-danger-text">{perfilError}</p>
            ) : perfil ? (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-ink-faint">Nombre</dt>
                  <dd className="text-ink">{perfil.name ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-faint">Registrado</dt>
                  <dd className="tnum text-ink">{formatFecha(perfil.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-faint">Racha</dt>
                  <dd className="tnum text-ink">{perfil.streak} días</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-faint">Coins</dt>
                  <dd className="flex flex-wrap items-center gap-2 tnum text-ink">
                    {perfil.coins.geckcoin} geckcoin · {perfil.coins.gcoin} gcoin
                    {resultado && (
                      <button
                        onClick={() => setCoinsModalAbierto(true)}
                        className="btn-ghost px-2 py-0.5 text-xs font-semibold normal-case"
                      >
                        Ajustar
                      </button>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-faint">Eventos activos</dt>
                  <dd className="tnum text-ink">{perfil.activeItems}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-faint">Última actividad</dt>
                  <dd className="tnum text-ink">{formatDia(perfil.lastActivity)}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-ink-faint">Cargando…</p>
            )}
          </div>

          {/* Suscripciones */}
          <div className="mt-4 border-t border-line pt-4">
            <p className="eyebrow mb-2">Suscripciones</p>
            {subError ? (
              <p className="text-sm font-semibold text-danger-text">{subError}</p>
            ) : resultado ? (
              resultado.subscriptions.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  Sin registro de suscripción
                  {resultado.proSource === 'grant' ? ' (Pro asignado por fuera del backoffice)' : ''}.
                </p>
              ) : (
                <ul className="space-y-2">
                  {resultado.subscriptions.map((s) => (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-surface-2 px-3 py-2.5 text-sm"
                    >
                      <span
                        className={`badge ${s.source === 'manual' ? 'badge-accent' : 'badge-done'}`}
                      >
                        {SOURCE_LABEL[s.source]}
                      </span>
                      <span className="text-ink-soft">{s.status}</span>
                      <span className="tnum text-ink-soft">vence: {formatFecha(s.expiresAt)}</span>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <p className="text-sm text-ink-faint">Cargando…</p>
            )}
          </div>

          {/* Personajes (geckos) */}
          <div className="mt-4 border-t border-line pt-4">
            <p className="eyebrow mb-2">Personajes</p>
            {geckosError ? (
              <p className="text-sm font-semibold text-danger-text">{geckosError}</p>
            ) : geckos ? (
              <ul className="space-y-2">
                {geckos.map((g) => {
                  const bloqueoQuitar = motivoBloqueoRevokeGecko(g)
                  return (
                    <li
                      key={g.type}
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-xl bg-surface-2 px-3 py-2.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink">{GECKO_LABEL[g.type]}</span>
                        <span
                          className={`badge ${
                            g.source === 'purchase'
                              ? 'badge-done'
                              : g.source === 'manual'
                                ? 'badge-accent'
                                : 'badge-neutral'
                          }`}
                        >
                          {comoConsiguio(g)}
                        </span>
                      </div>
                      {resultado && (
                        <div className="flex shrink-0 gap-2">
                          <button
                            onClick={() => setGeckoModalTipo(g.type)}
                            disabled={g.owned}
                            title={g.owned ? 'Ya tiene este personaje' : undefined}
                            className="btn-ghost px-3 py-1 text-xs"
                          >
                            Dar
                          </button>
                          <button
                            onClick={() => quitarGecko(g.type)}
                            disabled={Boolean(bloqueoQuitar) || revocandoGecko === g.type}
                            title={bloqueoQuitar ?? undefined}
                            className="btn-danger px-3 py-1 text-xs"
                          >
                            {revocandoGecko === g.type && (
                              <LoaderCircle size={12} className="animate-spin" />
                            )}
                            Quitar
                          </button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-sm text-ink-faint">Cargando…</p>
            )}
            <div className="mt-2 min-h-5">
              {geckoAccionError && (
                <span className="text-sm font-semibold text-danger-text">{geckoAccionError}</span>
              )}
            </div>
          </div>

          {/* Mascota / fase */}
          <div className="mt-4 border-t border-line pt-4">
            <p className="eyebrow mb-2">Mascota</p>
            {petError ? (
              <p className="text-sm font-semibold text-danger-text">{petError}</p>
            ) : pet ? (
              <div className="space-y-3">
                <p className="text-sm text-ink-soft">
                  {pet.eclosionado ? (
                    <>
                      Activo:{' '}
                      <span className="font-semibold text-ink">{GECKO_LABEL[pet.tipo as GeckoType]}</span>
                      {' · fase '}
                      {pet.fase} · <span className="tnum">{pet.puntos} pts</span>
                    </>
                  ) : (
                    'Huevo (sin eclosionar)'
                  )}
                </p>

                {resultado && (
                  <>
                    {/* Elegí el personaje: los botones de fase de abajo aplican a
                        ESTE, y "Aplicar" lo deja como el gecko activo. */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink-faint">Personaje:</span>
                      {(['princesa', 'mago', 'ninja'] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => setPersonajeSel(t)}
                          className={`badge transition-colors ${
                            personajeSel === t ? 'badge-accent' : 'badge-neutral'
                          }`}
                        >
                          {GECKO_LABEL[t]}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink-faint">Fase:</span>
                      {([1, 2, 3] as const).map((fase) => (
                        <button
                          key={fase}
                          onClick={() => setFaseModal(fase)}
                          disabled={pet.eclosionado && pet.tipo === personajeSel && pet.fase === fase}
                          title={
                            pet.eclosionado && pet.tipo === personajeSel && pet.fase === fase
                              ? 'Ya está en esta fase'
                              : undefined
                          }
                          className="btn-ghost px-3 py-1 text-xs"
                        >
                          Fase {fase}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <p className="text-sm text-ink-faint">Cargando…</p>
            )}
            <div className="mt-2 min-h-5">
              {petAccionError && (
                <span className="text-sm font-semibold text-danger-text">{petAccionError}</span>
              )}
            </div>
          </div>

          {resultado && (
            <>
              <div className="mt-2 min-h-5">
                {accionError && (
                  <span className="text-sm font-semibold text-danger-text">{accionError}</span>
                )}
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
                  className="btn-danger px-4 py-2 text-sm"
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

      {resultado && geckoModalTipo && (
        <GrantGeckoModal
          open={Boolean(geckoModalTipo)}
          onClose={() => setGeckoModalTipo(null)}
          onSubmit={(reason) => darGecko(geckoModalTipo, reason)}
          geckoName={GECKO_LABEL[geckoModalTipo]}
          email={resultado.email}
        />
      )}

      {resultado && faseModal && (
        <SetPetPhaseModal
          open={Boolean(faseModal)}
          onClose={() => setFaseModal(null)}
          onSubmit={(reason) => darFase(faseModal, reason)}
          fase={faseModal}
          geckoName={GECKO_LABEL[personajeSel]}
          email={resultado.email}
        />
      )}

      {resultado && (
        <AdjustCoinsModal
          open={coinsModalAbierto}
          onClose={() => setCoinsModalAbierto(false)}
          onSubmit={ajustarMonedas}
          email={resultado.email}
        />
      )}
    </div>
  )
}
