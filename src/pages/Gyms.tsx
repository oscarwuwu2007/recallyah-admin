import { useMemo, useState } from 'react'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getGyms, setGymBilling } from '../lib/api'
import type { GymRow } from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import FilterChips from '../components/ui/FilterChips'
import EmptyState from '../components/ui/EmptyState'
import { LoadingBlock } from '../components/ui/Spinner'
import Modal from '../components/Modal'

type Filter = 'all' | 'setup' | 'trial' | 'active' | 'late'

const BILLING: Record<GymRow['billing']['stage'], { label: string; cls: string }> = {
  trial: { label: 'En prueba', cls: 'badge-accent' },
  active: { label: 'Al día', cls: 'badge-done' },
  grace: { label: 'En gracia', cls: 'badge-warning' },
  readonly: { label: 'Solo lectura', cls: 'badge-danger' },
  suspended: { label: 'Suspendido', cls: 'badge-danger' },
}
const SETUP: Record<GymRow['setup']['stage'], { label: string; cls: string }> = {
  registered: { label: 'Sin datos del dueño', cls: 'badge-warning' },
  configuring: { label: 'Configurando', cls: 'badge-accent' },
  ready: { label: 'Listo', cls: 'badge-done' },
}

const fecha = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })

/** Suma un mes a una fecha AAAA-MM-DD sin saltarse días de fin de mes. */
function plusMonth(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + 1)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString().slice(0, 10)
}

/** Seguimiento de gimnasios: etapa de cobro, puesta en marcha, contacto del dueño y sedes a cobrar. */
export default function Gyms() {
  const { token } = useAuth()
  const { data, error, loading, reload } = useAsync(() => getGyms(token!), [token])
  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<GymRow | null>(null)

  const rows = useMemo(() => {
    const all = data ?? []
    return all.filter((g) => {
      if (filter === 'setup') return g.setup.stage !== 'ready'
      if (filter === 'trial') return g.billing.stage === 'trial'
      if (filter === 'active') return g.billing.stage === 'active'
      if (filter === 'late') return ['grace', 'readonly', 'suspended'].includes(g.billing.stage)
      return true
    })
  }, [data, filter])

  const sedes = (data ?? []).filter((g) => g.billing.stage !== 'suspended').reduce((n, g) => n + g.branches, 0)

  return (
    <div>
      <PageHeader title="Gimnasios" description="Quién entró, en qué etapa va y hasta cuándo tiene pagado. Cada sede activa es un plan a cobrar.">
        <FilterChips<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'all', label: `Todos${data ? ` (${data.length})` : ''}` },
            { id: 'setup', label: 'Por configurar' },
            { id: 'trial', label: 'En prueba' },
            { id: 'active', label: 'Al día' },
            { id: 'late', label: 'Vencidos' },
          ]}
        />
      </PageHeader>

      {data && (
        <p className="mb-4 text-sm text-ink-soft">
          Planes a cobrar (sedes activas): <strong className="text-ink">{sedes}</strong>
        </p>
      )}

      <Card flush>
        {error && <p className="p-4 text-sm font-medium text-danger-text">{error}</p>}
        {loading && !data && <LoadingBlock label="Cargando gimnasios…" />}
        {data && rows.length === 0 && <EmptyState title="Sin gimnasios aquí" description="Cuando alguien registre uno, aparece en esta lista." />}
        {rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="tbl min-w-[860px]">
              <thead>
                <tr>
                  <th>Gimnasio</th>
                  <th>Dueño</th>
                  <th>Puesta en marcha</th>
                  <th>Cobro</th>
                  <th>Sedes</th>
                  <th>Clientes</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((g) => {
                  const b = BILLING[g.billing.stage]
                  const s = SETUP[g.setup.stage]
                  const phone = g.owner.phone?.replace(/[^\d]/g, '')
                  return (
                    <tr key={g.id}>
                      <td>
                        <div className="font-medium text-ink">{g.name}</div>
                        <div className="text-xs text-ink-faint">
                          {g.country === 'MX' ? 'México' : 'Costa Rica'} · desde {fecha(g.createdAt.slice(0, 10))}
                        </div>
                      </td>
                      <td>
                        <div className="text-ink">{g.owner.name ?? <span className="text-ink-faint">Aún sin nombre</span>}</div>
                        <div className="text-xs text-ink-soft">
                          {phone ? (
                            <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" className="underline">
                              {g.owner.phone}
                            </a>
                          ) : (
                            'Sin teléfono'
                          )}
                          {g.owner.email && <> · {g.owner.email}</>}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${s.cls}`}>{s.label}</span>
                        <div className="mt-1 text-xs text-ink-faint tnum">
                          Tutorial {g.setup.done} de {g.setup.total}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${b.cls}`}>{b.label}</span>
                        <div className="mt-1 text-xs text-ink-faint">
                          {g.billing.paidUntil ? `Pagado hasta ${fecha(g.billing.paidUntil)}` : `Prueba hasta ${fecha(g.billing.coveredUntil)}`}
                          {g.billing.overdueDays > 0 && ` · ${g.billing.overdueDays} d vencido`}
                        </div>
                      </td>
                      <td className="tnum">{g.branches}</td>
                      <td className="tnum">{g.activeMembers}</td>
                      <td>
                        <button className="btn-secondary" onClick={() => setEditing(g)}>
                          Cobro y notas
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing && (
        <BillingDialog
          gym={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            reload()
          }}
        />
      )}
    </div>
  )
}

function BillingDialog({ gym, onClose, onSaved }: { gym: GymRow; onClose: () => void; onSaved: () => void }) {
  const { token } = useAuth()
  const [paidUntil, setPaidUntil] = useState(gym.billing.paidUntil ?? '')
  const [notes, setNotes] = useState(gym.adminNotes ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // Un mes más desde el vencimiento vigente (o desde hoy si ya venció o nunca pagó).
  const today = new Date().toISOString().slice(0, 10)
  const base = gym.billing.paidUntil && gym.billing.paidUntil > today ? gym.billing.paidUntil : today

  async function save() {
    setBusy(true)
    setError('')
    try {
      await setGymBilling(token!, gym.id, { paidUntil: paidUntil || null, adminNotes: notes })
      onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar')
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`Cobro · ${gym.name}`}>
      <div className="space-y-4 p-5">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-soft" htmlFor="paid">
            Pagado hasta
          </label>
          <input id="paid" type="date" className="input" value={paidUntil} onChange={(e) => setPaidUntil(e.target.value)} />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => setPaidUntil(plusMonth(base))}>
              +1 mes ({fecha(plusMonth(base))})
            </button>
            {gym.branches > 1 && <span className="self-center text-xs text-ink-faint">Cobre {gym.branches} planes (una por sede activa).</span>}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-soft" htmlFor="notes">
            Notas internas
          </label>
          <textarea
            id="notes"
            className="input"
            rows={3}
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej.: precio fundador, le escribí por WhatsApp el 20/10"
          />
        </div>
        {error && <p className="text-sm font-medium text-danger-text">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button type="button" className="btn-primary" onClick={save} disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
