import { useState } from 'react'
import { useAuth } from '../data/auth'
import PageHeader from '../components/ui/PageHeader'
import FilterChips from '../components/ui/FilterChips'
import AuditLogTable from '../components/admin/AuditLogTable'
import { useAsync } from '../lib/useAsync'
import { actionLabel, KNOWN_ACTIONS } from '../lib/auditFormat'
import * as api from '../lib/api'

const LIMIT = 50

const FILTERS = [
  { id: '', label: 'Todo' },
  ...KNOWN_ACTIONS.map((a) => ({ id: a, label: actionLabel(a) })),
]

export default function AuditLog() {
  const { token } = useAuth()
  const [action, setAction] = useState('')
  const [offset, setOffset] = useState(0)

  const page = useAsync(
    () => api.getAuditLog(token!, { action: action || undefined, limit: LIMIT, offset }),
    [token, action, offset],
  )

  const total = page.data?.total ?? 0
  const shown = page.data?.entries.length ?? 0
  const from = total === 0 ? 0 : offset + 1
  const to = offset + shown

  return (
    <div>
      <PageHeader
        title="Registro de cambios"
        description="Todo lo que se hizo desde el panel: Pro, personajes, fases de mascota y monedas. Lo más nuevo primero."
      >
        <FilterChips
          options={FILTERS}
          value={action}
          onChange={(a) => {
            setAction(a)
            setOffset(0)
          }}
        />
      </PageHeader>

      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <AuditLogTable entries={page.data?.entries} loading={page.loading} error={page.error} />
      </div>

      {total > LIMIT && (
        <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
          <span className="tnum">
            {from}–{to} de {total}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setOffset((o) => Math.max(0, o - LIMIT))}
              disabled={offset === 0 || page.loading}
              className="btn-secondary px-2.5 py-1 text-xs"
            >
              Anterior
            </button>
            <button
              onClick={() => setOffset((o) => o + LIMIT)}
              disabled={to >= total || page.loading}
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
