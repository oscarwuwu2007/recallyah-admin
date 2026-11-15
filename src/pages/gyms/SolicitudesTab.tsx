import { useMemo, useState } from 'react'
import { Inbox } from 'lucide-react'
import { useAsync } from '../../lib/useAsync'
import { getGymImprovements, setGymImprovementStatus } from '../../lib/api'
import type { GymImprovement, ImprovementStatus } from '../../lib/api'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { LoadingBlock } from '../../components/ui/Spinner'
import { COUNTRY, fechaHora } from './shared'

const CATEGORY: Record<string, string> = {
  clientes: 'Clientes',
  rutinas: 'Rutinas',
  clases: 'Clases',
  cobros: 'Cobros y planes',
  app: 'App Recallyah',
  otro: 'Otro',
}

const STATUS: Record<ImprovementStatus, { label: string; cls: string }> = {
  open: { label: 'Sin leer', cls: 'badge-warning' },
  read: { label: 'Leída', cls: 'badge-neutral' },
  done: { label: 'Atendida', cls: 'badge-done' },
}

/** Backoffice: las cartas de mejora que mandaron los gimnasios, agrupadas por gimnasio. */
export default function SolicitudesTab({ token }: { token: string }) {
  const { data, error, loading, reload } = useAsync(() => getGymImprovements(token), [token])
  const [busy, setBusy] = useState<string | null>(null)

  const porGym = useMemo(() => {
    const map = new Map<string, { name: string; country: string; sinLeer: number; items: GymImprovement[] }>()
    for (const r of data ?? []) {
      const g = map.get(r.gymId) ?? { name: r.gymName, country: r.country, sinLeer: 0, items: [] }
      g.items.push(r)
      if (r.status === 'open') g.sinLeer += 1
      map.set(r.gymId, g)
    }
    // Primero los gimnasios con solicitudes sin leer, luego por nombre.
    return [...map.values()].sort((a, b) => b.sinLeer - a.sinLeer || a.name.localeCompare(b.name))
  }, [data])

  const cambiar = async (r: GymImprovement, status: ImprovementStatus) => {
    setBusy(r.id)
    try {
      await setGymImprovementStatus(token, r.id, status)
      reload()
    } finally {
      setBusy(null)
    }
  }

  if (error) return <p className="mb-4 text-sm font-medium text-danger-text">{error}</p>
  if (loading && !data) return <LoadingBlock label="Cargando solicitudes…" />
  if (porGym.length === 0)
    return (
      <EmptyState
        icon={<Inbox size={28} />}
        title="Sin solicitudes todavía"
        description="Cuando un gimnasio escriba una carta de mejora desde su panel (Perfil → Solicitudes), aparecerá aquí."
      />
    )

  return (
    <div className="space-y-6">
      {porGym.map((g) => (
        <Card
          key={g.items[0].gymId}
          title={g.name}
          action={
            <span className="flex items-center gap-2 text-xs text-ink-faint">
              <span className="badge badge-neutral">{COUNTRY[g.country] ?? g.country}</span>
              {g.sinLeer > 0 && <span className="badge badge-warning">{g.sinLeer} sin leer</span>}
              <span>{g.items.length} {g.items.length === 1 ? 'carta' : 'cartas'}</span>
            </span>
          }
        >
          <ul className="divide-y divide-line">
            {g.items.map((r) => (
              <li key={r.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-accent">{CATEGORY[r.category] ?? r.category}</span>
                  <span className={`badge ${STATUS[r.status].cls}`}>{STATUS[r.status].label}</span>
                  <span className="text-xs text-ink-faint">{fechaHora(r.createdAt)} · {r.authorEmail}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm text-ink">{r.message}</p>
                <div className="flex flex-wrap gap-2">
                  {r.status === 'open' && (
                    <button className="btn-secondary btn-sm" disabled={busy === r.id} onClick={() => cambiar(r, 'read')}>
                      Marcar leída
                    </button>
                  )}
                  {r.status !== 'done' ? (
                    <button className="btn-primary btn-sm" disabled={busy === r.id} onClick={() => cambiar(r, 'done')}>
                      Marcar atendida
                    </button>
                  ) : (
                    <button className="btn-secondary btn-sm" disabled={busy === r.id} onClick={() => cambiar(r, 'read')}>
                      Reabrir
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  )
}
