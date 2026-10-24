import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Copy, Plus, Search } from 'lucide-react'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { createGymAdmin, getGymBoard } from '../lib/api'
import type { BoardGym, GymBoard } from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Metric, { SectionTitle } from '../components/ui/Metric'
import EmptyState from '../components/ui/EmptyState'
import { LoadingBlock } from '../components/ui/Spinner'
import Modal from '../components/Modal'
import GymDetail from './gyms/GymDetail'
import PlansTab from './gyms/PlansTab'
import { BILLING, COUNTRY, ROLE_LABEL, fecha, money, moneyMap, ownerKey, sumByCurrency, waLink } from './gyms/shared'

type Tab = 'resumen' | 'negocios' | 'duenos' | 'equipo' | 'planes' | 'cobros'

const TITLE: Record<Tab, { title: string; line: string }> = {
  resumen: { title: 'Resumen de gimnasios', line: 'Cuántos hay, cuánto se cobra y a quién cobrar hoy.' },
  negocios: { title: 'Negocios', line: 'Cada gimnasio con su dueño, plan y estado de cobro. Toca uno para ver su ficha.' },
  duenos: { title: 'Dueños y cadenas', line: 'Los negocios agrupados por dueño.' },
  equipo: { title: 'Encargados', line: 'Todo el personal de los gimnasios.' },
  planes: { title: 'Planes y precios', line: 'Lo que Recallyah le cobra a cada sede.' },
  cobros: { title: 'Cobros', line: 'Lo que ya cobraste y su historial.' },
}

/** Panel de gimnasios: cada sección vive en el menú lateral (/gyms/:tab). */
export default function Gyms() {
  const { tab } = useParams()
  const { token, isOwner } = useAuth()
  const { data, error, loading, reload } = useAsync(() => getGymBoard(token!), [token])
  const [openId, setOpenId] = useState<string | null>(null)

  const gyms = data?.gyms ?? []
  const open = gyms.find((g) => g.id === openId) ?? null

  if (!tab || !(tab in TITLE)) return <Navigate to="/gyms/resumen" replace />
  const t = tab as Tab
  if ((t === 'planes' || t === 'cobros') && !isOwner) return <Navigate to="/gyms/resumen" replace />

  // Con un negocio abierto, su ficha OCUPA la página (no es una ventana flotante
  // encima de todo): mismo sidebar, mismo layout, solo cambia el contenido.
  if (open && data) {
    return (
      <GymDetail
        gym={open}
        plans={data.plans}
        canSeeMoney={isOwner}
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

      {data && t === 'resumen' && <Resumen data={data} canSeeMoney={isOwner} onOpen={setOpenId} />}
      {data && t === 'negocios' && <Negocios data={data} canSeeMoney={isOwner} onOpen={setOpenId} onChanged={reload} />}
      {data && t === 'duenos' && <Duenos data={data} canSeeMoney={isOwner} onOpen={setOpenId} />}
      {data && t === 'equipo' && <Equipo gyms={gyms} onOpen={setOpenId} />}
      {data && t === 'planes' && isOwner && <PlansTab data={data} onChanged={reload} />}
      {data && t === 'cobros' && isOwner && <Cobros data={data} />}
    </div>
  )
}

const isLate = (g: BoardGym) => ['grace', 'readonly', 'suspended'].includes(g.billing.stage)
/** % de clientes activos que además usan la app de Recallyah (no solo los lleva el gym en papel/Excel mental). */
const appUsagePct = (g: BoardGym) => (g.activeMembers ? Math.round((g.appUsers / g.activeMembers) * 100) : 0)

// ── Resumen ────────────────────────────────────────────────────────────────
function Resumen({ data, canSeeMoney, onOpen }: { data: GymBoard; canSeeMoney: boolean; onOpen: (id: string) => void }) {
  const gyms = data.gyms
  const sedes = gyms.reduce((n, g) => n + g.branchList.filter((b) => b.active).length, 0)
  const clientes = gyms.reduce((n, g) => n + g.activeMembers, 0)
  const duenos = new Set(gyms.map(ownerKey)).size
  const monthly = sumByCurrency(gyms, (g) => g.currency, (g) => g.monthly)
  const porCobrar = useMemo(
    () =>
      gyms
        .filter((g) => (isLate(g) || (g.billing.daysLeft <= 7 && g.billing.stage !== 'trial')) && !g.disabledAt)
        .sort((a, b) => b.billing.overdueDays - a.billing.overdueDays),
    [gyms],
  )
  const enPrueba = gyms.filter((g) => g.billing.stage === 'trial')
  const appUsers = gyms.reduce((n, g) => n + g.appUsers, 0)
  const inbodyUsers = gyms.reduce((n, g) => n + g.inbodyMembers, 0)
  const bajoUso = useMemo(
    () =>
      gyms
        .filter((g) => !g.disabledAt && g.activeMembers >= 5 && appUsagePct(g) < 30)
        .sort((a, b) => appUsagePct(a) - appUsagePct(b)),
    [gyms],
  )

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Negocios" value={gyms.length} hint={`${duenos} dueños`} big />
        <Metric label="Sedes activas" value={sedes} />
        <Metric label="Clientes en total" value={clientes.toLocaleString('es-CR')} />
        <Metric label="En prueba" value={enPrueba.length} hint={`${gyms.filter(isLate).length} vencidos`} />
      </div>

      <SectionTitle>Uso del servicio</SectionTitle>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Metric label="Usan la app Recallyah" value={`${appUsers}/${clientes}`} hint={clientes ? `${Math.round((appUsers / clientes) * 100)}% de los clientes` : undefined} />
        <Metric label="Con seguimiento InBody" value={inbodyUsers} />
      </div>

      <SectionTitle>Gimnasios con poco uso de la app</SectionTitle>
      <Card flush>
        {bajoUso.length === 0 ? (
          <EmptyState title="Todos bien" description="Ningún gimnasio con 5+ clientes está por debajo del 30% de adopción." />
        ) : (
          <ul className="divide-y divide-line">
            {bajoUso.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 cursor-pointer" onClick={() => onOpen(g.id)}>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{g.name}</p>
                  <p className="text-xs text-ink-soft">{g.owner.name ?? 'Sin dueño'} · {g.activeMembers} clientes</p>
                </div>
                <span className="text-sm font-semibold tnum text-danger-text">
                  {g.appUsers}/{g.activeMembers} ({appUsagePct(g)}%)
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {canSeeMoney && data.money && (
        <>
          <SectionTitle>Plata</SectionTitle>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Metric label="Se cobra al mes (todos)" value={moneyMap(monthly)} big />
            <Metric label="Cobrado este mes" value={moneyMap(data.money.collectedThisMonth)} />
            <Metric label="Cobrado en total" value={moneyMap(data.money.collected)} />
          </div>
        </>
      )}

      <SectionTitle>Para cobrar o contactar</SectionTitle>
      <Card flush>
        {porCobrar.length === 0 ? (
          <EmptyState title="Nada pendiente" description="Ningún gimnasio está vencido ni por vencer esta semana." />
        ) : (
          <ul className="divide-y divide-line">
            {porCobrar.map((g) => {
              const b = BILLING[g.billing.stage]
              return (
                <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{g.name}</p>
                    <p className="text-xs text-ink-soft">
                      {g.owner.name ?? 'Sin dueño'} · {g.billing.overdueDays > 0 ? `${g.billing.overdueDays} días vencido` : `vence en ${g.billing.daysLeft} días`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge ${b.cls}`}>{b.label}</span>
                    {canSeeMoney && <span className="text-sm font-semibold tnum text-ink">{money(g.monthly, g.currency)}</span>}
                    <button className="btn-primary btn-sm" onClick={() => onOpen(g.id)}>
                      Cobrar
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}

// ── Negocios ───────────────────────────────────────────────────────────────
function Negocios({
  data,
  canSeeMoney,
  onOpen,
  onChanged,
}: {
  data: GymBoard
  canSeeMoney: boolean
  onOpen: (id: string) => void
  onChanged: () => void
}) {
  const [q, setQ] = useState('')
  const [country, setCountry] = useState('')
  const [status, setStatus] = useState('')
  const [plan, setPlan] = useState('')
  const [creating, setCreating] = useState(false)

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    return data.gyms.filter((g) => {
      if (country && g.country !== country) return false
      if (plan && !g.branchList.some((b) => b.active && b.plan === plan)) return false
      if (status === 'setup' && g.setup.stage === 'ready') return false
      if (status === 'late' && !isLate(g)) return false
      if (status && !['setup', 'late'].includes(status) && g.billing.stage !== status) return false
      if (!t) return true
      return [g.name, g.location, g.owner.name, g.owner.email, g.owner.phone, g.manager.name].some((v) => v?.toLowerCase().includes(t))
    })
  }, [data.gyms, q, country, status, plan])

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
        <select className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos los estados</option>
          <option value="trial">En prueba</option>
          <option value="active">Al día</option>
          <option value="late">Vencidos o suspendidos</option>
          <option value="setup">Por configurar</option>
        </select>
        <select className="input !w-auto" value={plan} onChange={(e) => setPlan(e.target.value)}>
          <option value="">Todos los planes</option>
          {data.plans.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
            </option>
          ))}
        </select>
        <button className="btn-primary ml-auto" onClick={() => setCreating(true)}>
          <Plus size={16} /> Nuevo negocio
        </button>
      </div>

      {creating && <NewGymModal onClose={() => setCreating(false)} onCreated={onChanged} />}

      <Card flush>
        {rows.length === 0 ? (
          <EmptyState title="Sin resultados" description="Prueba con otro filtro o búsqueda." />
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl min-w-[860px]">
              <thead>
                <tr>
                  <th>Negocio</th>
                  <th>Dueño</th>
                  <th>Clientes</th>
                  <th>Usa la app</th>
                  <th>InBody</th>
                  <th>Sedes · plan</th>
                  {canSeeMoney && <th>Al mes</th>}
                  <th>Cobro</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((g) => {
                  const b = BILLING[g.billing.stage]
                  const act = g.branchList.filter((x) => x.active)
                  return (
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
                      <td className="tnum">
                        {g.activeMembers === 0 ? (
                          <span className="text-ink-faint">—</span>
                        ) : (
                          <>
                            {g.appUsers}/{g.activeMembers}
                            <span className={`ml-1 text-xs ${appUsagePct(g) < 30 ? 'text-danger-text' : 'text-ink-faint'}`}>
                              ({appUsagePct(g)}%)
                            </span>
                          </>
                        )}
                      </td>
                      <td className="tnum text-ink-soft">{g.inbodyMembers}</td>
                      <td>
                        <div className="tnum">{act.length}</div>
                        <div className="text-xs text-ink-soft">{[...new Set(act.map((x) => x.plan))].join(', ')}</div>
                      </td>
                      {canSeeMoney && <td className="whitespace-nowrap tnum font-semibold text-ink">{money(g.monthly, g.currency)}</td>}
                      <td>
                        <span className={`badge ${b.cls}`}>{b.label}</span>
                        <div className="mt-1 text-xs text-ink-faint">
                          {g.billing.paidUntil ? `hasta ${fecha(g.billing.paidUntil)}` : `prueba hasta ${fecha(g.billing.coveredUntil)}`}
                        </div>
                      </td>
                    </tr>
                  )
                })}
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

// ── Dueños y cadenas ───────────────────────────────────────────────────────
function Duenos({ data, canSeeMoney, onOpen }: { data: GymBoard; canSeeMoney: boolean; onOpen: (id: string) => void }) {
  const groups = useMemo(() => {
    const map = new Map<string, BoardGym[]>()
    for (const g of data.gyms) map.set(ownerKey(g), [...(map.get(ownerKey(g)) ?? []), g])
    return [...map.values()].sort((a, b) => b.length - a.length || b.reduce((n, g) => n + g.activeMembers, 0) - a.reduce((n, g) => n + g.activeMembers, 0))
  }, [data.gyms])

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        {groups.length} dueños · {groups.filter((g) => g.length > 1).length} con más de un negocio (cadenas).
      </p>
      {groups.map((list) => {
        const g0 = list[0]
        const sedes = list.reduce((n, g) => n + g.branchList.filter((b) => b.active).length, 0)
        const clientes = list.reduce((n, g) => n + g.activeMembers, 0)
        const monthly = sumByCurrency(list, (g) => g.currency, (g) => g.monthly)
        const wa = waLink(g0.owner.phone)
        return (
          <Card key={ownerKey(g0)}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-ink">{g0.owner.name ?? 'Dueño sin nombre'}</p>
                <p className="text-xs text-ink-soft">
                  {[g0.owner.phone, g0.owner.email].filter(Boolean).join(' · ') || 'Sin datos de contacto'}
                </p>
                {wa && (
                  <a href={wa} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-semibold text-accent-text underline">
                    WhatsApp
                  </a>
                )}
              </div>
              <div className="flex items-center gap-4 text-right text-xs text-ink-soft">
                <span>
                  <b className="block text-base text-ink tnum">{list.length}</b>negocios
                </span>
                <span>
                  <b className="block text-base text-ink tnum">{sedes}</b>sedes
                </span>
                <span>
                  <b className="block text-base text-ink tnum">{clientes}</b>clientes
                </span>
                {canSeeMoney && (
                  <span>
                    <b className="block text-base text-ink tnum">{moneyMap(monthly)}</b>al mes
                  </span>
                )}
              </div>
            </div>
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
              {list.map((g) => (
                <li key={g.id}>
                  <button className="flex w-full flex-wrap items-center justify-between gap-2 p-3 text-left hover:bg-surface-2" onClick={() => onOpen(g.id)}>
                    <span className="text-sm font-medium text-ink">{g.name}</span>
                    <span className="flex items-center gap-2 text-xs text-ink-soft">
                      {g.activeMembers} clientes · {g.branchList.filter((b) => b.active).length} sedes
                      <span className={`badge ${BILLING[g.billing.stage].cls}`}>{BILLING[g.billing.stage].label}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )
      })}
    </div>
  )
}

// ── Encargados (todo el personal de los gimnasios) ─────────────────────────
function Equipo({ gyms, onOpen }: { gyms: BoardGym[]; onOpen: (id: string) => void }) {
  const [role, setRole] = useState<'' | 'OWNER' | 'MANAGER' | 'TRAINER'>('')
  const [gymId, setGymId] = useState('')
  const all = useMemo(() => gyms.flatMap((g) => g.staff.map((s) => ({ ...s, gym: g }))), [gyms])
  const rows = all.filter((s) => (!role || s.role === role) && (!gymId || s.gym.id === gymId))
  const count = (r: string) => all.filter((s) => s.role === r).length
  const gymOptions = useMemo(() => [...gyms].sort((a, b) => a.name.localeCompare(b.name, 'es')), [gyms])

  return (
    <div>
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Metric label="Dueños" value={count('OWNER')} />
        <Metric label="Encargados" value={count('MANAGER')} big />
        <Metric label="Entrenadores" value={count('TRAINER')} />
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {([['MANAGER', 'Encargados'], ['OWNER', 'Dueños'], ['TRAINER', 'Entrenadores'], ['', 'Todos']] as const).map(([id, label]) => (
          <button key={id} className={role === id ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} onClick={() => setRole(id)}>
            {label}
          </button>
        ))}
        <select className="input ml-auto !w-auto !py-1.5" value={gymId} onChange={(e) => setGymId(e.target.value)}>
          <option value="">Todos los gimnasios</option>
          {gymOptions.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>
      <Card flush>
        {rows.length === 0 ? (
          <EmptyState title="Nadie con ese cargo" description="Los gimnasios aún no han registrado personal con este cargo." />
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl min-w-[600px]">
              <thead>
                <tr>
                  <th>Persona</th>
                  <th>Cargo</th>
                  <th>Gimnasio</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={`${s.gym.id}:${s.email}`} className="cursor-pointer" onClick={() => onOpen(s.gym.id)}>
                    <td>
                      <div className="font-medium text-ink">{s.name ?? s.email}</div>
                      {s.name && <div className="text-xs text-ink-soft">{s.email}</div>}
                    </td>
                    <td>
                      <span className="badge badge-neutral">{ROLE_LABEL[s.role]}</span>
                    </td>
                    <td className="text-ink-soft">{s.gym.name}</td>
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

// ── Cobros ─────────────────────────────────────────────────────────────────
function Cobros({ data }: { data: GymBoard }) {
  const m = data.money
  if (!m) return null
  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Metric label="Cobrado este mes" value={moneyMap(m.collectedThisMonth)} big />
        <Metric label="Cobrado en total" value={moneyMap(m.collected)} />
      </div>
      <SectionTitle>Historial</SectionTitle>
      <Card flush>
        {m.payments.length === 0 ? (
          <EmptyState title="Aún no hay cobros" description="Cuando registres un cobro desde la ficha de un negocio, aparece aquí." />
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl min-w-[640px]">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Negocio</th>
                  <th>Monto</th>
                  <th>Cubre hasta</th>
                  <th>Nota</th>
                </tr>
              </thead>
              <tbody>
                {m.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="whitespace-nowrap text-ink-soft">{fecha(p.createdAt)}</td>
                    <td className="font-medium text-ink">{p.gymName}</td>
                    <td className="whitespace-nowrap tnum font-semibold text-ink">
                      {money(p.amount, p.currency)} <span className="text-xs font-normal text-ink-faint">· {p.months} {p.months === 1 ? 'mes' : 'meses'}</span>
                    </td>
                    <td className="whitespace-nowrap text-ink-soft">{fecha(p.newPaidUntil)}</td>
                    <td className="text-ink-soft">{p.note ?? ''}</td>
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
