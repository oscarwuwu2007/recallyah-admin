import { LoadingBlock } from '../ui/Spinner'
import EmptyState from '../ui/EmptyState'
import { formatFecha } from '../../lib/format'
import { actionBadgeClass, actionLabel, metaSummary } from '../../lib/auditFormat'
import type { AuditLogEntry } from '../../lib/types'

interface AuditLogTableProps {
  entries: AuditLogEntry[] | undefined
  loading: boolean
  error: string | undefined
  /** Oculta la columna "Usuario" (tab de una ficha: siempre es el mismo). */
  hideUser?: boolean
}

function Identity({ email, id }: { email: string | null; id: string }) {
  if (email) return <span className="break-all text-ink">{email}</span>
  return (
    <span className="font-mono text-xs text-ink-faint" title={id}>
      {id.slice(0, 8)}…
    </span>
  )
}

export default function AuditLogTable({ entries, loading, error, hideUser }: AuditLogTableProps) {
  if (error) return <p className="p-4 text-sm font-medium text-danger-text">{error}</p>
  if (loading && !entries) return <LoadingBlock label="Cargando auditoría…" />
  if (entries && entries.length === 0) {
    return (
      <EmptyState
        title="Sin acciones registradas"
        description="Cuando un admin otorgue o revoque algo, aparece acá."
      />
    )
  }
  if (!entries) return null

  return (
    <>
      {/* Móvil: una tarjeta por acción */}
      <ul className="divide-y divide-line sm:hidden">
        {entries.map((e) => {
          const { reason, facts } = metaSummary(e.metadata)
          return (
            <li key={e.id} className="space-y-1.5 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`${actionBadgeClass(e.action)} whitespace-nowrap`}>
                  {actionLabel(e.action)}
                </span>
                <span className="tnum text-xs text-ink-faint">{formatFecha(e.createdAt)}</span>
              </div>
              <p className="text-sm">
                {!hideUser && (
                  <>
                    <Identity email={e.targetUser.email} id={e.targetUser.id} />
                    <span className="text-ink-faint"> · por </span>
                  </>
                )}
                <span className="text-ink-soft">
                  {hideUser ? 'Admin: ' : ''}
                  <Identity email={e.admin.email} id={e.admin.id} />
                </span>
              </p>
              {(reason || facts.length > 0) && (
                <p className="text-xs text-ink-soft">
                  {reason}
                  {reason && facts.length > 0 && ' — '}
                  {facts.length > 0 && <span className="text-ink-faint">{facts.join(' · ')}</span>}
                </p>
              )}
            </li>
          )
        })}
      </ul>

      {/* Escritorio: tabla */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="tbl">
          <thead>
            <tr>
              <th>Acción</th>
              {!hideUser && <th>Usuario</th>}
              <th>Admin</th>
              <th>Fecha</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => {
              const { reason, facts } = metaSummary(e.metadata)
              return (
                <tr key={e.id}>
                  <td>
                    <span className={`${actionBadgeClass(e.action)} whitespace-nowrap`}>
                      {actionLabel(e.action)}
                    </span>
                  </td>
                  {!hideUser && (
                    <td>
                      <Identity email={e.targetUser.email} id={e.targetUser.id} />
                    </td>
                  )}
                  <td>
                    <Identity email={e.admin.email} id={e.admin.id} />
                  </td>
                  <td className="whitespace-nowrap tnum text-ink-soft">{formatFecha(e.createdAt)}</td>
                  <td className="max-w-sm">
                    {reason ? (
                      <span className="text-ink">{reason}</span>
                    ) : (
                      <span className="text-ink-faint">—</span>
                    )}
                    {facts.length > 0 && (
                      <span className="mt-0.5 block text-xs text-ink-faint">{facts.join(' · ')}</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
