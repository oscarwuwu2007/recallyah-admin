import { useMemo, useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { createGymLead, deleteGymLead, getGymLeads, updateGymLead } from '../lib/api'
import type { GymLead } from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import { LoadingBlock } from '../components/ui/Spinner'
import Modal from '../components/Modal'

type Status = GymLead['status']

const STATUS: { id: Status; label: string; cls: string }[] = [
  { id: 'pending', label: 'Por contactar', cls: 'badge-neutral' },
  { id: 'contacted', label: 'Contactado', cls: 'badge-accent' },
  { id: 'replied', label: 'Respondió', cls: 'badge-warning' },
  { id: 'demo', label: 'Demo', cls: 'badge-warning' },
  { id: 'signed', label: 'Registrado', cls: 'badge-done' },
  { id: 'rejected', label: 'No le interesa', cls: 'badge-danger' },
]
const S = Object.fromEntries(STATUS.map((s) => [s.id, s])) as Record<Status, (typeof STATUS)[number]>

const waLink = (phone: string | null) => {
  const d = phone?.replace(/\D/g, '')
  return d ? `https://wa.me/${d}` : null
}

/** Seguimiento de gimnasios que ya contactamos: embudo por etapa, búsqueda y ficha de cada uno. */
export default function Seguimiento() {
  const { token, access } = useAuth()
  const { data, error, loading, set } = useAsync(() => getGymLeads(token!), [token])
  const [country, setCountry] = useState<string>(access?.region ?? '')
  const [status, setStatus] = useState<Status | ''>('')
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<GymLead | null>(null)
  const [msg, setMsg] = useState('')

  const all = data ?? []
  const inCountry = useMemo(() => all.filter((r) => !country || r.country === country), [all, country])
  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    for (const r of inCountry) c[r.status] = (c[r.status] ?? 0) + 1
    return c
  }, [inCountry])

  // Gimnasios (sin padre) con sus sedes debajo; un filtro que calza con una sede muestra a su gimnasio.
  const groups = useMemo(() => {
    const t = q.trim().toLowerCase()
    const match = (r: GymLead) =>
      (!status || r.status === status) &&
      (!t || [r.name, r.city, r.contactName, r.phone, r.email, r.instagram, r.notes, r.nextStep].some((v) => v?.toLowerCase().includes(t)))
    const children = new Map<string, GymLead[]>()
    for (const r of inCountry) if (r.parentId) children.set(r.parentId, [...(children.get(r.parentId) ?? []), r])
    const roots = inCountry.filter((r) => !r.parentId || !inCountry.some((p) => p.id === r.parentId))
    return roots
      .map((r) => ({ root: r, kids: children.get(r.id) ?? [] }))
      .filter(({ root, kids }) => match(root) || kids.some(match))
  }, [inCountry, status, q])

  const replace = (row: GymLead) => data && set(data.map((r) => (r.id === row.id ? row : r)))

  async function save(row: GymLead, patch: Partial<GymLead>) {
    setMsg('')
    try {
      const next = await updateGymLead(token!, row.id, patch)
      replace(next)
      setEditing((e) => (e && e.id === next.id ? next : e))
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'No se pudo guardar')
    }
  }

  async function add(parentId?: string) {
    setMsg('')
    try {
      const row = await createGymLead(token!, { country: (country || 'CR') as GymLead['country'], ...(parentId && { parentId }) })
      if (data) set([...data, row])
      setEditing(row)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'No se pudo agregar')
    }
  }

  async function remove(row: GymLead) {
    if (!window.confirm(`¿Borrar "${row.name || 'este gimnasio'}"?`)) return
    try {
      await deleteGymLead(token!, row.id)
      if (data) set(data.filter((r) => r.id !== row.id))
      setEditing(null)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'No se pudo borrar')
    }
  }

  return (
    <div>
      <PageHeader
        title="Seguimiento"
        description="Los gimnasios que estamos contactando, de primer mensaje a registrado."
        actions={
          <button className="btn-primary" onClick={() => add()}>
            <Plus size={16} /> Agregar gimnasio
          </button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {STATUS.map((s) => {
          const on = status === s.id
          return (
            <button
              key={s.id}
              onClick={() => setStatus(on ? '' : s.id)}
              className={`rounded-2xl border p-3 text-left transition-colors ${on ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:bg-surface-2'}`}
            >
              <p className="text-[26px] font-bold leading-none tnum text-ink">{counts[s.id] ?? 0}</p>
              <p className="mt-1.5 text-xs font-medium text-ink-soft">{s.label}</p>
            </button>
          )
        })}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[14rem] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input className="input !pl-9" placeholder="Buscar por nombre, ciudad, contacto, teléfono…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {!access?.region && (
          <select className="input !w-auto" value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">Todos los países</option>
            <option value="CR">Costa Rica</option>
            <option value="MX">México</option>
          </select>
        )}
      </div>

      {msg && <p className="mb-3 text-sm font-medium text-danger-text">{msg}</p>}
      {error && <p className="mb-3 text-sm font-medium text-danger-text">{error}</p>}
      {loading && !data && <LoadingBlock label="Cargando…" />}

      {data && (
        <Card flush>
          {groups.length === 0 ? (
            <EmptyState title="Nada por aquí" description="Cambia el filtro o agrega un gimnasio nuevo." />
          ) : (
            <ul className="divide-y divide-line">
              {groups.map(({ root, kids }) => (
                <li key={root.id}>
                  <LeadRow row={root} onOpen={() => setEditing(root)} />
                  {kids.map((k) => (
                    <LeadRow key={k.id} row={k} child onOpen={() => setEditing(k)} />
                  ))}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {editing && (
        <LeadEditor
          key={editing.id}
          row={editing}
          roots={all.filter((r) => !r.parentId && r.id !== editing.id && r.country === editing.country)}
          onSave={(patch) => save(editing, patch)}
          onAddBranch={() => add(editing.id)}
          onDelete={() => remove(editing)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

function LeadRow({ row, child, onOpen }: { row: GymLead; child?: boolean; onOpen: () => void }) {
  const s = S[row.status]
  const wa = waLink(row.phone)
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-surface-2 ${child ? 'bg-surface-2/40 pl-9' : ''}`}>
      <button className="min-w-0 flex-1 text-left" onClick={onOpen}>
        <p className="truncate text-sm font-semibold text-ink">
          {child && <span className="mr-1 text-ink-faint">↳</span>}
          {row.name || <span className="text-ink-faint">Sin nombre</span>}
        </p>
        <p className="truncate text-xs text-ink-soft">
          {[row.country === 'MX' ? 'México' : 'Costa Rica', row.city, row.contactName].filter(Boolean).join(' · ')}
        </p>
        {row.nextStep && <p className="mt-0.5 truncate text-xs text-ink-faint">Próximo: {row.nextStep}</p>}
      </button>
      {wa && (
        <a href={wa} target="_blank" rel="noreferrer" className="btn-ghost btn-sm" onClick={(e) => e.stopPropagation()}>
          WhatsApp
        </a>
      )}
      <span className={`badge ${s.cls}`}>{s.label}</span>
    </div>
  )
}

function LeadEditor({
  row,
  roots,
  onSave,
  onAddBranch,
  onDelete,
  onClose,
}: {
  row: GymLead
  roots: GymLead[]
  onSave: (patch: Partial<GymLead>) => void
  onAddBranch: () => void
  onDelete: () => void
  onClose: () => void
}) {
  const [f, setF] = useState(row)
  const dirty = JSON.stringify(f) !== JSON.stringify(row)
  const text = (key: 'name' | 'city' | 'contactName' | 'phone' | 'email' | 'instagram' | 'nextStep', label: string) => (
    <label className="block text-xs font-medium text-ink-soft">
      {label}
      <input className="input mt-1" value={f[key] ?? ''} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
    </label>
  )

  return (
    <Modal open onClose={onClose} title={row.name || 'Nuevo gimnasio'} size="lg">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {STATUS.map((s) => (
            <button key={s.id} className={f.status === s.id ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} onClick={() => setF({ ...f, status: s.id })}>
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {text('name', 'Gimnasio')}
          {text('city', 'Ciudad')}
          {text('contactName', 'Persona de contacto')}
          {text('phone', 'Teléfono / WhatsApp')}
          {text('email', 'Correo')}
          {text('instagram', 'Instagram')}
          <label className="block text-xs font-medium text-ink-soft">
            País
            <select className="input mt-1" value={f.country} onChange={(e) => setF({ ...f, country: e.target.value as GymLead['country'] })}>
              <option value="CR">Costa Rica</option>
              <option value="MX">México</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-ink-soft">
            Último contacto
            <input type="date" className="input mt-1" value={f.contactedAt ?? ''} onChange={(e) => setF({ ...f, contactedAt: e.target.value || null })} />
          </label>
          <label className="block text-xs font-medium text-ink-soft sm:col-span-2">
            Es sede de (cadena)
            <select className="input mt-1" value={f.parentId ?? ''} onChange={(e) => setF({ ...f, parentId: e.target.value || null })}>
              <option value="">— Es un gimnasio por sí solo</option>
              {roots.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name || 'Sin nombre'}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2">{text('nextStep', 'Próximo paso')}</div>
          <label className="block text-xs font-medium text-ink-soft sm:col-span-2">
            Notas
            <textarea className="input mt-1" rows={3} maxLength={1000} value={f.notes ?? ''} onChange={(e) => setF({ ...f, notes: e.target.value })} />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
          <div className="flex gap-2">
            <button className="btn-danger" onClick={onDelete}>
              <Trash2 size={15} /> Borrar
            </button>
            {!row.parentId && (
              <button className="btn-secondary" onClick={onAddBranch}>
                <Plus size={15} /> Agregar sede
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={onClose}>
              Cerrar
            </button>
            <button
              className="btn-primary"
              disabled={!dirty}
              onClick={() => {
                const patch: Partial<GymLead> = {}
                for (const k of Object.keys(f) as (keyof GymLead)[]) if (f[k] !== row[k]) (patch as Record<string, unknown>)[k] = f[k]
                onSave(patch)
              }}
            >
              Guardar cambios
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
