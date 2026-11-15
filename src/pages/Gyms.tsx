import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Copy, Plus, Search } from 'lucide-react'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { createGymAdmin, getGymBoard } from '../lib/api'
import type { GymBoard } from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Metric from '../components/ui/Metric'
import EmptyState from '../components/ui/EmptyState'
import { LoadingBlock } from '../components/ui/Spinner'
import Modal from '../components/Modal'
import GymDetail from './gyms/GymDetail'
import { COUNTRY } from './gyms/shared'

// Modelo "solo rutinas": solo Resumen + Gimnasios (alta/activar/desactivar/QR).
type Tab = 'resumen' | 'negocios'

const TITLE: Record<Tab, { title: string; line: string }> = {
  resumen: { title: 'Resumen de gimnasios', line: 'Gimnasios activos, personas que escanearon el QR y usan la app.' },
  negocios: { title: 'Gimnasios', line: 'Cada gimnasio con su dueño y estado. Toque uno para ver su ficha.' },
}

/** Panel de gimnasios: cada sección vive en el menú lateral (/gyms/:tab). */
export default function Gyms() {
  const { tab } = useParams()
  const { token } = useAuth()
  const { data, error, loading, reload } = useAsync(() => getGymBoard(token!), [token])
  const [openId, setOpenId] = useState<string | null>(null)

  const gyms = data?.gyms ?? []
  const open = gyms.find((g) => g.id === openId) ?? null

  // Modelo "solo rutinas": tabs ocultos redirigen al resumen.
  if (!tab || !(tab in TITLE)) return <Navigate to="/gyms/resumen" replace />
  const t = tab as Tab

  // Con un negocio abierto, su ficha OCUPA la página.
  if (open && data) {
    return (
      <GymDetail
        gym={open}
        plans={data.plans}
        canSeeMoney={false}
        onClose={() => setOpenId(null)}
        onChanged={reload}
      />
    )
  }

  return (
    <div>
      <PageHeader title={TITLE[t].title} description={TITLE[t].line} />

      {error && <p className="mb-4 text-sm font-medium text-danger-text">{error}</p>}
      {loading && !data && <LoadingBlock label="Cargando gimnasios…" />}

      {data && t === 'resumen' && <Resumen data={data} onOpen={setOpenId} />}
      {data && t === 'negocios' && <Negocios data={data} onOpen={setOpenId} onChanged={reload} />}
    </div>
  )
}

// ── Resumen ────────────────────────────────────────────────────────────────
// Modelo "solo rutinas": 3 métricas (gimnasios activos, personas registradas, usan la app).
function Resumen({ data, onOpen }: { data: GymBoard; onOpen: (id: string) => void }) {
  const gyms = data.gyms
  const activos = gyms.filter((g) => !g.disabledAt)
  const personas = gyms.reduce((n, g) => n + g.activeMembers, 0)
  const appUsers = gyms.reduce((n, g) => n + g.appUsers, 0)

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Metric label="Gimnasios activos" value={activos.length} big />
        <Metric label="Personas registradas" value={personas.toLocaleString('es-CR')} hint="Escanearon el QR" />
        <Metric label="Usan la app" value={appUsers.toLocaleString('es-CR')} hint={personas ? `${Math.round((appUsers / personas) * 100)}% del total` : undefined} />
      </div>

      <h3 className="mb-3 mt-6 text-sm font-semibold text-ink-soft">Gimnasios</h3>
      <Card flush>
        {activos.length === 0 ? (
          <EmptyState title="Sin gimnasios activos" description="Cree uno desde la sección Gimnasios." />
        ) : (
          <ul className="divide-y divide-line">
            {activos.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 cursor-pointer" onClick={() => onOpen(g.id)}>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{g.name}</p>
                  <p className="text-xs text-ink-faint">{g.owner.name ?? 'Sin dueño'} · {COUNTRY[g.country] ?? g.country}</p>
                </div>
                <span className="text-sm font-semibold tnum text-ink">
                  {g.activeMembers} {g.activeMembers === 1 ? 'persona' : 'personas'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

// ── Negocios ───────────────────────────────────────────────────────────────
function Negocios({
  data,
  onOpen,
  onChanged,
}: {
  data: GymBoard
  onOpen: (id: string) => void
  onChanged: () => void
}) {
  const [q, setQ] = useState('')
  const [country, setCountry] = useState('')
  const [creating, setCreating] = useState(false)

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    return data.gyms.filter((g) => {
      if (country && g.country !== country) return false
      if (!t) return true
      return [g.name, g.location, g.owner.name, g.owner.email, g.owner.phone].some((v) => v?.toLowerCase().includes(t))
    })
  }, [data.gyms, q, country])

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[14rem] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input className="input !pl-9" placeholder="Buscar gimnasio, dueño, correo o teléfono" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input !w-auto" value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">Todos los países</option>
          <option value="CR">Costa Rica</option>
          <option value="MX">México</option>
        </select>
        <button className="btn-primary ml-auto" onClick={() => setCreating(true)}>
          <Plus size={16} /> Nuevo gimnasio
        </button>
      </div>

      {creating && <NewGymModal onClose={() => setCreating(false)} onCreated={onChanged} />}

      <Card flush>
        {rows.length === 0 ? (
          <EmptyState title="Sin resultados" description="Pruebe con otro filtro o búsqueda." />
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl min-w-[520px]">
              <thead>
                <tr>
                  <th>Gimnasio</th>
                  <th>Dueño</th>
                  <th>Personas</th>
                  <th>Usan la app</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((g) => (
                    <tr key={g.id} className="cursor-pointer" onClick={() => onOpen(g.id)}>
                      <td>
                        <div className="font-medium text-ink">{g.name}</div>
                        <div className="text-xs text-ink-faint">{COUNTRY[g.country] ?? g.country}</div>
                      </td>
                      <td>
                        <div className="text-ink">{g.owner.name ?? <span className="text-ink-faint">Sin nombre</span>}</div>
                        <div className="text-xs text-ink-soft">{g.owner.phone ?? g.owner.email ?? ''}</div>
                      </td>
                      <td className="tnum font-semibold text-ink">{g.activeMembers}</td>
                      <td className="tnum text-ink-soft">{g.appUsers}</td>
                      <td>
                        <span className={`badge ${g.disabledAt ? 'badge-danger' : 'badge-ok'}`}>
                          {g.disabledAt ? 'Inactivo' : 'Activo'}
                        </span>
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

// ── Alta de negocio: crea el gym y la cuenta del dueño (correo+contraseña a mano) ──
function NewGymModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { token } = useAuth()
  const [form, setForm] = useState({ name: '', ownerEmail: '', ownerName: '', ownerPhone: '', location: '', country: 'CR' as 'CR' | 'MX' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ gymName: string; email: string; password: string | null; existingAccount: boolean } | null>(null)
  const [copied, setCopied] = useState(false)

  async function submit() {
    setBusy(true)
    setError('')
    try {
      const res = await createGymAdmin(token!, {
        name: form.name.trim(),
        ownerEmail: form.ownerEmail.trim(),
        ...(form.ownerName.trim() && { ownerName: form.ownerName.trim() }),
        ...(form.ownerPhone.trim() && { ownerPhone: form.ownerPhone.trim() }),
        ...(form.location.trim() && { location: form.location.trim() }),
        country: form.country,
      })
      setDone({ gymName: res.name, email: res.email, password: res.password, existingAccount: res.existingAccount })
      onCreated()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear el negocio')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    const message = done.password
      ? `Hola, ya tiene acceso al panel de ${done.gymName} en Recallyah Board.\n\nCorreo: ${done.email}\nContraseña: ${done.password}\n\nAl entrar le vamos a pedir que elija su propia contraseña.`
      : `Hola, ya tiene acceso al panel de ${done.gymName} en Recallyah Board.\n\nCon su correo ${done.email} y la contraseña de su cuenta de Recallyah de siempre.`
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(message)
        setCopied(true)
      } catch {
        setError('No se pudo copiar. Selecciónela y cópiela a mano.')
      }
    }
    return (
      <Modal open onClose={onClose} title="Negocio creado">
        <div className="space-y-3 text-sm">
          <p className="text-ink">
            Se creó <b>{done.gymName}</b>. {done.password ? 'Páguele estos datos al dueño:' : 'Ya tenía cuenta de Recallyah, así que entra con su contraseña de siempre.'}
          </p>
          <dl className="grid gap-2 rounded-lg bg-surface-2 p-3">
            <div className="grid grid-cols-[90px_1fr] items-baseline gap-2">
              <dt className="text-ink-soft">Correo</dt>
              <dd className="font-semibold text-ink">{done.email}</dd>
            </div>
            {done.password && (
              <div className="grid grid-cols-[90px_1fr] items-baseline gap-2">
                <dt className="text-ink-soft">Contraseña</dt>
                <dd className="font-mono text-base font-semibold tracking-wide text-ink">{done.password}</dd>
              </div>
            )}
          </dl>
          {done.password && <p className="text-xs text-ink-soft">Guárdela o envíela ahora: por seguridad no se vuelve a mostrar.</p>}
          {error && <p className="text-sm font-medium text-danger-text">{error}</p>}
          <div className="flex gap-2">
            <button type="button" className="btn flex items-center gap-2" onClick={copy}>
              <Copy size={16} aria-hidden />
              {copied ? 'Copiado' : 'Copiar mensaje'}
            </button>
            <button className="btn-primary flex-1" onClick={onClose}>
              Listo
            </button>
          </div>
        </div>
      </Modal>
    )
  }

  return (
    <Modal open onClose={onClose} title="Nuevo negocio">
      <div className="space-y-3">
        <Labeled label="Nombre del gimnasio">
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej. Gym Fuerza Total" />
        </Labeled>
        <Labeled label="Correo del dueño (con esto va a entrar al panel)">
          <input className="input" type="email" value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} placeholder="dueno@correo.com" />
        </Labeled>
        <div className="grid grid-cols-2 gap-3">
          <Labeled label="Nombre del dueño (opcional)">
            <input className="input" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
          </Labeled>
          <Labeled label="Teléfono del dueño (opcional)">
            <input className="input" value={form.ownerPhone} onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })} />
          </Labeled>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Labeled label="País">
            <select className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value as 'CR' | 'MX' })}>
              <option value="CR">Costa Rica</option>
              <option value="MX">México</option>
            </select>
          </Labeled>
          <Labeled label="Ubicación (opcional)">
            <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Ciudad, barrio…" />
          </Labeled>
        </div>
        {error && <p className="text-sm font-medium text-danger-text">{error}</p>}
        <button className="btn-primary w-full" disabled={busy || !form.name.trim() || !form.ownerEmail.trim()} onClick={submit}>
          {busy ? 'Creando…' : 'Crear negocio'}
        </button>
      </div>
    </Modal>
  )
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-xs text-ink-soft">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  )
}

// Modelo "solo rutinas": Dueños/cadenas, Encargados y Cobros eliminados del frontend.
