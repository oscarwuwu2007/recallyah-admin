import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowUp, ChevronRight, Search } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { LoadingBlock } from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useAuth } from '../../data/auth'
import { useAsync } from '../../lib/useAsync'
import { useDebounced } from '../../lib/useDebounced'
import { getUserList } from '../../lib/api'
import type { UserListRow, UserPlanFilter, UserSort } from '../../lib/api'
import { formatDia, formatFecha } from '../../lib/format'

const PLANS: { id: UserPlanFilter; label: string }[] = [
  { id: '', label: 'Todos' },
  { id: 'free', label: 'Free' },
  { id: 'pro', label: 'Pro' },
  { id: 'pro_paid', label: 'Pro pagando' },
  { id: 'pro_granted', label: 'Pro regalados' },
]

const LIMIT = 25

function platformLabel(p: string | null) {
  if (!p) return null
  return p === 'ios' ? 'iOS' : p === 'android' ? 'Android' : p === 'web' ? 'Web' : p
}

function PlanBadge({ u }: { u: UserListRow }) {
  if (!u.isPro) return <span className="badge badge-neutral">Free</span>
  return (
    <span className="badge badge-done">Pro{u.proSource === 'grant' ? ' · regalo' : ''}</span>
  )
}

export default function UsersPage() {
  const navigate = useNavigate()
  const { token } = useAuth()

  const [q, setQ] = useState('')
  const [plan, setPlan] = useState<UserPlanFilter>('')
  const [sort, setSort] = useState<UserSort>('joined')
  const [order, setOrder] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)

  const dq = useDebounced(q.trim(), 250)

  const res = useAsync(
    () => getUserList(token!, { q: dq, plan, sort, order, page, limit: LIMIT }),
    [token, dq, plan, sort, order, page],
  )
  const data = res.data

  function toggleSort(col: UserSort) {
    if (sort === col) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'))
    else {
      setSort(col)
      setOrder(col === 'email' ? 'asc' : 'desc')
    }
    setPage(1)
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (data && data.users.length === 1) navigate(`/users/${data.users[0].id}`)
  }

  const SortHead = ({ col, children }: { col: UserSort; children: React.ReactNode }) => (
    <th>
      <button
        onClick={() => toggleSort(col)}
        className="inline-flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-faint hover:text-ink"
      >
        {children}
        {sort === col && (order === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
      </button>
    </th>
  )

  const showEmpty = !data || data.users.length === 0

  return (
    <div>
      <PageHeader
        title="Usuarios"
        description={
          data
            ? `${data.total} ${data.total === 1 ? 'cuenta' : 'cuentas'}`
            : 'Todas las cuentas de Recallyah.'
        }
      />

      <form onSubmit={onSubmit} className="relative">
        <Search
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
        />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setPage(1)
          }}
          placeholder="Buscar por email o nombre…"
          autoFocus
          spellCheck={false}
          className="input-base pl-10"
        />
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {PLANS.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              setPlan(p.id)
              setPage(1)
            }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              plan === p.id
                ? 'bg-accent text-on-accent'
                : 'border border-line-strong text-ink-soft hover:bg-surface-2'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
        {res.error ? (
          <p className="p-4 text-sm font-medium text-danger-text">{res.error}</p>
        ) : res.loading && !data ? (
          <LoadingBlock />
        ) : showEmpty ? (
          <EmptyState
            title="Sin resultados"
            description={dq ? `Nada coincide con “${dq}”.` : 'No hay usuarios.'}
          />
        ) : (
          <>
            {/* Móvil: una fila = una tarjeta */}
            <ul className="divide-y divide-line sm:hidden">
              {data.users.map((u) => (
                <li key={u.id}>
                  <button
                    onClick={() => navigate(`/users/${u.id}`)}
                    className="flex w-full items-center gap-2 p-3.5 text-left active:bg-surface-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{u.email}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">
                        <PlanBadge u={u} />
                        {platformLabel(u.platform) && <span>{platformLabel(u.platform)}</span>}
                        <span className="tnum">racha {u.streak} d</span>
                        <span className="tnum">activo {formatDia(u.lastActivity)}</span>
                      </p>
                    </div>
                    <ChevronRight size={16} className="shrink-0 text-ink-faint" />
                  </button>
                </li>
              ))}
            </ul>

            {/* Escritorio: tabla */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="tbl">
                <thead>
                  <tr>
                    <SortHead col="email">Usuario</SortHead>
                    <th>Plan</th>
                    <th>Plataforma</th>
                    <SortHead col="lastActive">Última actividad</SortHead>
                    <SortHead col="streak">Racha</SortHead>
                    <SortHead col="joined">Registrado</SortHead>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.id} onClick={() => navigate(`/users/${u.id}`)} className="cursor-pointer">
                      <td>
                        <div className="font-medium text-ink">{u.email}</div>
                        {u.name && <div className="text-xs text-ink-faint">{u.name}</div>}
                      </td>
                      <td>
                        <PlanBadge u={u} />
                      </td>
                      <td className="text-ink-soft">
                        {platformLabel(u.platform) ?? <span className="text-ink-faint">—</span>}
                      </td>
                      <td className="whitespace-nowrap tnum text-ink-soft">
                        {formatDia(u.lastActivity)}
                      </td>
                      <td className="tnum text-ink-soft">{u.streak} d</td>
                      <td className="whitespace-nowrap tnum text-ink-soft">
                        {formatFecha(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {data && data.pages > 1 && (
        <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
          <span className="tnum">
            Página {data.page} de {data.pages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || res.loading}
              className="btn-secondary px-2.5 py-1 text-xs"
            >
              Anterior
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= data.pages || res.loading}
              className="btn-secondary px-2.5 py-1 text-xs"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
