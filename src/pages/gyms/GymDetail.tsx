import { useState } from 'react'
import Modal from '../../components/Modal'
import Metric from '../../components/ui/Metric'
import { useAuth } from '../../data/auth'
import { registerGymPayment, setBranchPlanAdmin, setGymBilling, setGymDisabledAdmin } from '../../lib/api'
import type { BoardGym, PlatformPlan } from '../../lib/api'
import { BILLING, COUNTRY, ROLE_LABEL, SETUP, fecha, money, waLink } from './shared'

// Dirección del panel del gimnasio (Recallyah Board). En producción se define con VITE_BOARD_URL.
const BOARD_URL = (import.meta.env.VITE_BOARD_URL as string | undefined) ?? 'http://localhost:5191'

/** Ficha completa de un negocio: dueño, encargado, equipo, sedes con su plan y el cobro. */
export default function GymDetail({
  gym,
  plans,
  canSeeMoney,
  onClose,
  onChanged,
}: {
  gym: BoardGym
  plans: PlatformPlan[]
  canSeeMoney: boolean
  onClose: () => void
  onChanged: () => void
}) {
  const { token } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [months, setMonths] = useState(1)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [notes, setNotes] = useState(gym.adminNotes ?? '')

  const b = BILLING[gym.billing.stage]
  const s = SETUP[gym.setup.stage]
  const activeBranches = gym.branchList.filter((x) => x.active)
  const expected = (gym.monthly ?? 0) * months
  const wa = waLink(gym.owner.phone)

  async function run(fn: () => Promise<unknown>) {
    setBusy(true)
    setError('')
    try {
      await fn()
      onChanged()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar')
    } finally {
      setBusy(false)
    }
  }

  const charge = () =>
    run(() =>
      registerGymPayment(token!, gym.id, {
        months,
        ...(canSeeMoney && amount !== '' && { amount: Number(amount) }),
        ...(note.trim() && { note }),
      }),
    ).then(() => {
      setAmount('')
      setNote('')
    })

  return (
    <Modal open onClose={onClose} title={gym.name} size="lg">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`badge ${b.cls}`}>{b.label}</span>
          <span className={`badge ${s.cls}`}>{s.label}</span>
          <span className="badge badge-neutral">{COUNTRY[gym.country] ?? gym.country}</span>
          <span className="text-xs text-ink-faint">Desde {fecha(gym.createdAt)}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric label="Clientes activos" value={gym.activeMembers} />
          <Metric label="Sedes activas" value={activeBranches.length} />
          <Metric label="Equipo" value={gym.staff.length} />
          {canSeeMoney && <Metric label="Se le cobra al mes" value={money(gym.monthly, gym.currency)} />}
        </div>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Dueño y encargado</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Person title="Dueño" p={gym.owner} />
            <Person title="Encargado" p={gym.manager} />
          </div>
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className="btn-secondary btn-sm mt-3 inline-flex">
              Escribir al dueño por WhatsApp
            </a>
          )}
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Sedes y plan</h3>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {gym.branchList.map((br) => (
              <li key={br.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">
                    {br.name} {br.isMain && <span className="badge badge-neutral">Principal</span>}{' '}
                    {!br.active && <span className="badge badge-danger">Inactiva</span>}
                  </p>
                  <p className="truncate text-xs text-ink-soft">
                    {br.activeMembers} clientes{br.address && ` · ${br.address}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    className="input !w-auto !py-1.5"
                    value={br.plan}
                    disabled={busy}
                    onChange={(e) => run(() => setBranchPlanAdmin(token!, gym.id, br.id, e.target.value))}
                  >
                    {plans
                      .filter((p) => p.active || p.code === br.plan)
                      .map((p) => (
                        <option key={p.code} value={p.code}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                  {canSeeMoney && <span className="w-28 text-right text-sm font-semibold tnum text-ink">{br.active ? money(br.price, gym.currency) : '—'}</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Equipo del gimnasio</h3>
          {gym.staff.length === 0 ? (
            <p className="text-sm text-ink-faint">Todavía no hay personal registrado.</p>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {gym.staff.map((m) => (
                <li key={m.email} className="flex items-center justify-between gap-3 p-3 text-sm">
                  <span className="min-w-0 truncate text-ink">
                    {m.name ?? m.email} {m.name && <span className="text-xs text-ink-faint">{m.email}</span>}
                  </span>
                  <span className="badge badge-neutral">{ROLE_LABEL[m.role]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Cobro</h3>
          <p className="text-sm text-ink-soft">
            {gym.billing.paidUntil ? `Pagado hasta ${fecha(gym.billing.paidUntil)}` : `Prueba hasta ${fecha(gym.billing.coveredUntil)}`}
            {gym.billing.overdueDays > 0 && ` · ${gym.billing.overdueDays} días vencido`}
            {gym.lastPayment && canSeeMoney && ` · último cobro ${money(gym.lastPayment.amount, gym.currency)} (${fecha(gym.lastPayment.createdAt)})`}
          </p>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <label className="text-xs text-ink-soft">
              Meses
              <select className="input mt-1 !w-24 !py-1.5" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
                {[1, 2, 3, 6, 12].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            {canSeeMoney && (
              <label className="text-xs text-ink-soft">
                Monto recibido ({gym.currency})
                <input
                  className="input mt-1 !w-40 !py-1.5"
                  type="number"
                  min={0}
                  placeholder={String(expected)}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </label>
            )}
            <label className="min-w-[10rem] flex-1 text-xs text-ink-soft">
              Nota (SINPE, transferencia…)
              <input className="input mt-1 !py-1.5" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            <button className="btn-primary" disabled={busy} onClick={charge}>
              Registrar cobro
            </button>
          </div>
          {canSeeMoney && <p className="mt-2 text-xs text-ink-faint">Si no escribes monto se registra el precio de sus planes ({money(expected, gym.currency)}).</p>}
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Notas internas</h3>
          <textarea className="input" rows={3} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ej.: precio fundador, le escribí por WhatsApp" />
          <button
            className="btn-secondary btn-sm mt-2"
            disabled={busy || notes === (gym.adminNotes ?? '')}
            onClick={() => run(() => setGymBilling(token!, gym.id, { paidUntil: gym.billing.paidUntil, adminNotes: notes }))}
          >
            Guardar notas
          </button>
        </section>

        {error && <p className="text-sm font-medium text-danger-text">{error}</p>}

        <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">
          <a href={BOARD_URL} target="_blank" rel="noreferrer" className="btn-secondary">
            Abrir Recallyah Board
          </a>
          {gym.disabledAt ? (
            <button className="btn-primary" disabled={busy} onClick={() => run(() => setGymDisabledAdmin(token!, gym.id, false))}>
              Reactivar gimnasio
            </button>
          ) : (
            <button
              className="btn-danger"
              disabled={busy}
              onClick={() => window.confirm(`¿Suspender "${gym.name}"? Su personal no podrá entrar.`) && run(() => setGymDisabledAdmin(token!, gym.id, true))}
            >
              Suspender
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}

function Person({ title, p }: { title: string; p: { name: string | null; phone: string | null; email: string | null } }) {
  return (
    <div className="rounded-xl bg-surface-2 p-3 text-sm">
      <p className="text-xs text-ink-faint">{title}</p>
      <p className="font-medium text-ink">{p.name ?? <span className="text-ink-faint">Sin nombre</span>}</p>
      <p className="text-xs text-ink-soft">{p.phone ?? 'Sin teléfono'}</p>
      <p className="break-all text-xs text-ink-soft">{p.email ?? 'Sin correo'}</p>
    </div>
  )
}
