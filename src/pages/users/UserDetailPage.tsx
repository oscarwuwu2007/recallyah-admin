import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { useAuth } from '../../data/auth'
import Tabs from '../../components/ui/Tabs'
import { LoadingBlock } from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUserBundle } from './useUserBundle'
import type { UserActionCtx } from './tabs/ctx'
import OverviewTab from './tabs/OverviewTab'
import SubscriptionTab from './tabs/SubscriptionTab'
import CharactersTab from './tabs/CharactersTab'
import PetTab from './tabs/PetTab'
import CoinsTab from './tabs/CoinsTab'
import AuditTab from './tabs/AuditTab'

const TABS = [
  { id: 'overview', label: 'Resumen' },
  { id: 'subscription', label: 'Suscripción' },
  { id: 'characters', label: 'Personajes' },
  { id: 'pet', label: 'Mascota' },
  { id: 'coins', label: 'Monedas' },
  { id: 'audit', label: 'Registro' },
]

export default function UserDetailPage() {
  const { id = '' } = useParams()
  const query = decodeURIComponent(id)
  const { token } = useAuth()
  const bundle = useUserBundle(query, token)
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab')! : 'overview'
  const setTab = (id: string) => setParams((p) => {
    p.set('tab', id)
    return p
  }, { replace: true })

  // Identidad para el header y el id resuelto para las mutaciones.
  const email =
    bundle.subscription.data?.email ?? bundle.profile.data?.email ?? query
  const resolvedId =
    bundle.subscription.data?.userId ?? bundle.profile.data?.userId ?? null
  const isPro = bundle.subscription.data?.isPro ?? null

  const ctx = useMemo<UserActionCtx>(
    () => ({ token, userId: resolvedId, email }),
    [token, resolvedId, email],
  )

  return (
    <div>
      <Link
        to="/users"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-faint hover:text-ink"
      >
        <ArrowLeft size={15} /> Usuarios
      </Link>

      {bundle.loading ? (
        <LoadingBlock label="Cargando ficha…" />
      ) : bundle.fatalError ? (
        <EmptyState
          title="No se pudo cargar el usuario"
          description={bundle.fatalError}
          action={
            <button onClick={bundle.reload} className="btn-secondary">
              <RefreshCw size={15} /> Reintentar
            </button>
          }
        />
      ) : (
        <>
          <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-semibold tracking-tight text-ink">{email}</h1>
                {isPro !== null && (
                  <span className={`badge ${isPro ? 'badge-done' : 'badge-neutral'}`}>
                    {isPro ? 'Pro' : 'Free'}
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-xs text-ink-faint">
                {resolvedId ?? 'id sin resolver'}
              </p>
            </div>
            <button onClick={bundle.reload} className="btn-secondary shrink-0 self-start">
              <RefreshCw size={15} /> Recargar
            </button>
          </header>

          <Tabs tabs={TABS} active={tab} onChange={setTab} />

          <div key={tab} className="anim-in pt-6">
            {tab === 'overview' && <OverviewTab bundle={bundle} />}
            {tab === 'subscription' && <SubscriptionTab bundle={bundle} ctx={ctx} />}
            {tab === 'characters' && <CharactersTab bundle={bundle} ctx={ctx} />}
            {tab === 'pet' && <PetTab bundle={bundle} ctx={ctx} />}
            {tab === 'coins' && <CoinsTab bundle={bundle} ctx={ctx} />}
            {tab === 'audit' && <AuditTab ctx={ctx} />}
          </div>
        </>
      )}
    </div>
  )
}
