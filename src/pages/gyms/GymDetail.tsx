import { useEffect, useState } from 'react'
import { ArrowLeft, Printer } from 'lucide-react'
import Metric from '../../components/ui/Metric'
import { useAuth } from '../../data/auth'
import {
  getGymAudit,
  getGymSessions,
  markGymQrPrintedAdmin,
  registerGymPayment,
  resetOwnerPasswordAdmin,
  rotateGymQrAdmin,
  setBranchPlanAdmin,
  setGymBilling,
  setGymDisabledAdmin,
  setGymFounderAdmin,
} from '../../lib/api'
import type { BoardGym, GymHistoryEvent, GymSession, PlatformPlan } from '../../lib/api'
import { QrPoster } from '../../components/QrCode'
import { BILLING, COUNTRY, ROLE_LABEL, SETUP, fecha, fechaHora, money, waLink } from './shared'

// Dirección del panel del gimnasio (Recallyah Board). En producción se define con VITE_BOARD_URL.
const BOARD_URL = (import.meta.env.VITE_BOARD_URL as string | undefined) ?? 'http://localhost:5191'
// Mismo formato que usa Recallyah Board para imprimir el QR (ver recallyah-gym/src/lib/qr.ts).
const QR_BASE = (import.meta.env.VITE_QR_BASE_URL as string | undefined) ?? 'https://recallyah.com/gym'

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
  const [sessions, setSessions] = useState<GymSession[] | null>(null)
  const [history, setHistory] = useState<GymHistoryEvent[] | null>(null)
  const [qrBusy, setQrBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [printing, setPrinting] = useState(false)

  useEffect(() => {
    if (!printing) return
    void markGymQrPrintedAdmin(token!, gym.id).catch(() => undefined)
    // Espera a que el cartel se pinte antes de abrir la impresión.
    const t = setTimeout(() => {
      window.print()
      setPrinting(false)
    }, 250)
    return () => clearTimeout(t)
  }, [printing])

  useEffect(() => {
    getGymSessions(token!, gym.id)
      .then(setSessions)
      .catch(() => setSessions([]))
    getGymAudit(token!, gym.id)
      .then(setHistory)
      .catch(() => setHistory([]))
  }, [token, gym.id])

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

  const qrUrl = `${QR_BASE.replace(/\/+$/, '')}/${gym.qrToken}`
  async function copyQr() {
    try {
      await navigator.clipboard.writeText(qrUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* el navegador puede negar el portapapeles: sin feedback, no es grave */
    }
  }
  const [newPass, setNewPass] = useState<{ email: string; password: string } | null>(null)
  const [passBusy, setPassBusy] = useState(false)
  const [passCopied, setPassCopied] = useState(false)
  const [confirmPass, setConfirmPass] = useState(false)
  const [passError, setPassError] = useState('')
  async function resetPassword() {
    setConfirmPass(false)
    setPassBusy(true)
    setPassError('')
    setNewPass(null)
    try {
      setNewPass(await resetOwnerPasswordAdmin(token!, gym.id))
      setPassCopied(false)
    } catch (e) {
      setPassError(e instanceof Error ? e.message : 'No se pudo generar la contraseña')
    } finally {
      setPassBusy(false)
    }
  }
  async function copyPassword() {
    if (!newPass) return
    try {
      await navigator.clipboard.writeText(
        `Hola, ya tiene acceso al panel de ${gym.name} en Recallyah Board.

Correo: ${newPass.email}
Contraseña: ${newPass.password}

Al entrar le vamos a pedir que elija su propia contraseña.`,
      )
      setPassCopied(true)
    } catch {
      /* sin portapapeles: la contraseña queda a la vista para copiarla a mano */
    }
  }
  async function revokeQr() {
    if (!window.confirm('¿Revocar este QR? El físico que tengan impreso deja de servir y se genera uno nuevo.')) return
    setQrBusy(true)
    setError('')
    try {
      await rotateGymQrAdmin(token!, gym.id)
      onChanged()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo revocar el QR')
    } finally {
      setQrBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <button onClick={onClose} className="btn-secondary btn-sm mb-3">
          <ArrowLeft size={16} /> Volver a negocios
        </button>
        <h1 className="truncate text-xl font-bold text-ink">{gym.name}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className={`badge ${b.cls}`}>{b.label}</span>
          <span className={`badge ${s.cls}`}>{s.label}</span>
          <span className="badge badge-neutral">{COUNTRY[gym.country] ?? gym.country}</span>
          {canSeeMoney && (
            <button
              type="button"
              className={`badge ${gym.isFounder ? 'badge-done' : 'badge-neutral'}`}
              disabled={busy}
              title="Precio founder vs. normal: clic para cambiar"
              onClick={() => run(() => setGymFounderAdmin(token!, gym.id, !gym.isFounder))}
            >
              {gym.isFounder ? 'Founder' : 'Normal'}
            </button>
          )}
          <span className="text-xs text-ink-faint">Desde {fecha(gym.createdAt)}</span>
        </div>
      </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric label="Clientes activos" value={gym.activeMembers} />
          <Metric label="Sedes activas" value={activeBranches.length} />
          <Metric label="Equipo" value={gym.staff.length} />
          {canSeeMoney && <Metric label="Se le cobra al mes" value={money(gym.monthly, gym.currency)} />}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Metric
            label="Usan la app Recallyah"
            value={`${gym.appUsers}/${gym.activeMembers}`}
            hint={gym.activeMembers ? `${Math.round((gym.appUsers / gym.activeMembers) * 100)}% de sus clientes` : 'Sin clientes activos'}
          />
          <Metric label="Con seguimiento InBody" value={gym.inbodyMembers} />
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
          {confirmPass ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-line p-3 text-sm">
              <span className="text-ink-soft">¿Generar una contraseña nueva para el dueño? La que use hoy deja de servir y se le cierran las sesiones.</span>
              <button className="btn-primary btn-sm" disabled={passBusy} onClick={resetPassword}>
                Sí, generar
              </button>
              <button className="btn-secondary btn-sm" onClick={() => setConfirmPass(false)}>
                Cancelar
              </button>
            </div>
          ) : (
            <button className="btn-secondary btn-sm mt-3 ml-2 inline-flex" disabled={passBusy} onClick={() => setConfirmPass(true)}>
              {passBusy ? 'Generando…' : 'Generar nueva contraseña'}
            </button>
          )}
          {passError && <p className="mt-3 text-sm font-medium text-danger-text">{passError}</p>}
          {newPass && (
            <div className="mt-3 space-y-2 rounded-xl border border-line p-3 text-sm">
              <p className="text-ink-soft">
                Correo: <b className="break-all text-ink">{newPass.email}</b>
              </p>
              <p className="text-ink-soft">
                Contraseña: <span className="font-mono text-base font-semibold tracking-wide text-ink">{newPass.password}</span>
              </p>
              <p className="text-xs text-ink-faint">Envíela ahora: no se vuelve a mostrar. Al entrar le pedirá elegir la suya.</p>
              <button className="btn-secondary btn-sm" onClick={copyPassword}>
                {passCopied ? 'Copiado' : 'Copiar mensaje'}
              </button>
            </div>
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
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    className="input !w-auto min-w-0 max-w-full !py-1.5"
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
                  {canSeeMoney && <span className="shrink-0 text-right text-sm font-semibold tnum text-ink">{br.active ? money(br.price, gym.currency) : '—'}</span>}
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
          <h3 className="mb-2 text-sm font-semibold text-ink">Código QR</h3>
          <p className="mb-2 text-xs text-ink-faint">Con este QR los clientes se vinculan al gimnasio desde la app. Revocarlo invalida el físico impreso al instante.</p>
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3">
            <code className="min-w-0 flex-1 break-all text-xs text-ink-soft">{qrUrl}</code>
            <button className="btn-secondary btn-sm shrink-0" onClick={copyQr}>
              {copied ? 'Copiado' : 'Copiar'}
            </button>
            <button className="btn-primary btn-sm shrink-0" onClick={() => setPrinting(true)}>
              <Printer size={14} /> Imprimir
            </button>
            <button className="btn-danger btn-sm shrink-0" disabled={qrBusy} onClick={revokeQr}>
              {qrBusy ? 'Revocando…' : 'Revocar y generar uno nuevo'}
            </button>
          </div>
        </section>
        {printing && <QrPoster gymName={gym.name} value={qrUrl} />}

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Historial de hechos</h3>
          <p className="mb-2 text-xs text-ink-faint">Personal, cobros, QR y cambios — de quien usa el Board y de lo que hace Recallyah con este negocio.</p>
          {history === null ? (
            <p className="text-sm text-ink-faint">Cargando…</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-ink-faint">Todavía no hay hechos registrados.</p>
          ) : (
            <ul className="max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line">
              {history.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate text-ink">{h.summary}</p>
                    <p className="truncate text-xs text-ink-soft">
                      {fechaHora(h.createdAt)} · {h.actorEmail}
                    </p>
                  </div>
                  <span className={`badge ${h.source === 'admin' ? 'badge-accent' : 'badge-neutral'}`}>
                    {h.source === 'admin' ? 'Recallyah' : 'Board'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink">Sesiones del Board</h3>
          <p className="mb-2 text-xs text-ink-faint">Cada vez que alguien entra al panel de este gimnasio queda una fila acá (y se avisa por correo al dueño).</p>
          {sessions === null ? (
            <p className="text-sm text-ink-faint">Cargando…</p>
          ) : sessions.length === 0 ? (
            <p className="text-sm text-ink-faint">Todavía no hay sesiones registradas.</p>
          ) : (
            <ul className="max-h-56 divide-y divide-line overflow-y-auto rounded-xl border border-line">
              {sessions.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate text-ink">
                      {s.staffName ?? s.staffEmail} <span className="text-xs text-ink-faint">{s.staffEmail}</span>
                    </p>
                    <p className="truncate text-xs text-ink-soft">
                      {fechaHora(s.createdAt)} · IP {s.ip ?? '—'} · {s.userAgent ?? '—'}
                    </p>
                  </div>
                  <span className="badge badge-neutral">{ROLE_LABEL[s.role]}</span>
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
