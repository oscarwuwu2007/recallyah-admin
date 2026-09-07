import { useState } from 'react'
import { useAuth } from '../../../data/auth'
import AuditLogTable from '../../../components/admin/AuditLogTable'
import EmptyState from '../../../components/ui/EmptyState'
import { useAsync } from '../../../lib/useAsync'
import * as api from '../../../lib/api'
import type { UserActionCtx } from './ctx'

const LIMIT = 25

// Historial de acciones administrativas SOBRE esta cuenta (audit_logs filtrado
// por targetUserId). Del más reciente al más antiguo.
export default function AuditTab({ ctx }: { ctx: UserActionCtx }) {
  const { token } = useAuth()
  const [offset, setOffset] = useState(0)

  const page = useAsync(
    () =>
      ctx.userId
        ? api.getAuditLog(token!, { targetUserId: ctx.userId, limit: LIMIT, offset })
        : Promise.resolve(null),
    [token, ctx.userId, offset],
  )

  if (!ctx.userId) {
    return (
      <EmptyState
        title="ID sin resolver"
        description="No se pudo resolver el ID interno de la cuenta, así que no se puede consultar su auditoría."
      />
    )
  }

  const data = page.data ?? undefined
  const total = data?.total ?? 0
  const to = offset + (data?.entries.length ?? 0)

  return (
    <div>
      <div className="card overflow-hidden">
        <AuditLogTable
          entries={data?.entries}
          loading={page.loading}
          error={page.error}
          hideUser
        />
      </div>

      {total > LIMIT && (
        <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
          <span className="tnum">
            {total === 0 ? 0 : offset + 1}–{to} de {total}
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
