import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import Card from '../../components/ui/Card'
import { useAuth } from '../../data/auth'
import { createPlatformPlan, deletePlatformPlan, updatePlatformPlan } from '../../lib/api'
import type { GymBoard, PlatformPlan } from '../../lib/api'

/** Planes que Recallyah le cobra a cada sede: precio en colones y en pesos, tope de clientes y estado. */
export default function PlansTab({ data, onChanged }: { data: GymBoard; onChanged: () => void }) {
  const { token } = useAuth()
  const [msg, setMsg] = useState('')
  const [draft, setDraft] = useState({ code: '', name: '', maxMembers: '', priceCrcFounder: '', priceMxnFounder: '', priceCrcNormal: '', priceMxnNormal: '' })

  const usage = (code: string) => data.gyms.reduce((n, g) => n + g.branchList.filter((b) => b.active && b.plan === code).length, 0)

  async function run(fn: () => Promise<unknown>) {
    setMsg('')
    try {
      await fn()
      onChanged()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'No se pudo guardar')
    }
  }

  const num = (v: string) => (v.trim() === '' ? undefined : Math.max(0, Math.round(Number(v)) || 0))

  async function add() {
    await run(async () => {
      await createPlatformPlan(token!, {
        code: draft.code,
        name: draft.name,
        maxMembers: num(draft.maxMembers) ?? null,
        priceCrcFounder: num(draft.priceCrcFounder) ?? 0,
        priceMxnFounder: num(draft.priceMxnFounder) ?? 0,
        priceCrcNormal: num(draft.priceCrcNormal) ?? 0,
        priceMxnNormal: num(draft.priceMxnNormal) ?? 0,
      })
      setDraft({ code: '', name: '', maxMembers: '', priceCrcFounder: '', priceMxnFounder: '', priceCrcNormal: '', priceMxnNormal: '' })
    })
  }

  return (
    <div>
      <p className="mb-4 text-sm text-ink-soft">
        Cada sede activa paga un plan. Cambia los precios aquí y todo el panel se recalcula. Los clientes que cada plan cubre es solo una guía: el plan de cada sede lo eliges tú en la ficha del negocio.
      </p>
      {msg && <p className="mb-3 text-sm font-medium text-danger-text">{msg}</p>}

      <Card flush>
        <div className="overflow-x-auto">
          <table className="tbl min-w-[980px]">
            <thead>
              <tr>
                <th>Plan</th>
                <th>Hasta (clientes)</th>
                <th>Founder ₡</th>
                <th>Founder $MX</th>
                <th>Normal ₡</th>
                <th>Normal $MX</th>
                <th>Sedes</th>
                <th>Activo</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.plans.map((p) => (
                <PlanRow
                  key={p.id}
                  p={p}
                  used={usage(p.code)}
                  onSave={(patch) => run(() => updatePlatformPlan(token!, p.id, patch))}
                  onDelete={() => window.confirm(`¿Borrar el plan ${p.name}?`) && run(() => deletePlatformPlan(token!, p.id))}
                />
              ))}
              <tr>
                <td>
                  <div className="flex gap-2">
                    <input className="input !w-20" placeholder="Código" maxLength={16} value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} />
                    <input className="input !w-40" placeholder="Nombre (ej. Plan XL)" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  </div>
                </td>
                <td>
                  <input className="input !w-28" type="number" min={1} placeholder="Sin tope" value={draft.maxMembers} onChange={(e) => setDraft({ ...draft, maxMembers: e.target.value })} />
                </td>
                <td>
                  <input className="input !w-28" type="number" min={0} placeholder="0" value={draft.priceCrcFounder} onChange={(e) => setDraft({ ...draft, priceCrcFounder: e.target.value })} />
                </td>
                <td>
                  <input className="input !w-28" type="number" min={0} placeholder="0" value={draft.priceMxnFounder} onChange={(e) => setDraft({ ...draft, priceMxnFounder: e.target.value })} />
                </td>
                <td>
                  <input className="input !w-28" type="number" min={0} placeholder="0" value={draft.priceCrcNormal} onChange={(e) => setDraft({ ...draft, priceCrcNormal: e.target.value })} />
                </td>
                <td>
                  <input className="input !w-28" type="number" min={0} placeholder="0" value={draft.priceMxnNormal} onChange={(e) => setDraft({ ...draft, priceMxnNormal: e.target.value })} />
                </td>
                <td colSpan={3}>
                  <button className="btn-primary btn-sm" disabled={!draft.code.trim() || !draft.name.trim()} onClick={add}>
                    <Plus size={14} /> Agregar plan
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function PlanRow({ p, used, onSave, onDelete }: { p: PlatformPlan; used: number; onSave: (patch: Partial<PlatformPlan>) => void; onDelete: () => void }) {
  return (
    <tr>
      <td>
        <div className="flex items-center gap-2">
          <span className="badge badge-neutral">{p.code}</span>
          <Field value={p.name} width="!w-40" onSave={(v) => v.trim() && onSave({ name: v.trim() })} />
        </div>
      </td>
      <td>
        <Field value={p.maxMembers?.toString() ?? ''} placeholder="Sin tope" number width="!w-28" onSave={(v) => onSave({ maxMembers: v === '' ? null : Number(v) })} />
      </td>
      <td>
        <Field value={String(p.priceCrcFounder ?? 0)} number width="!w-28" onSave={(v) => onSave({ priceCrcFounder: Number(v) || 0 })} />
      </td>
      <td>
        <Field value={String(p.priceMxnFounder ?? 0)} number width="!w-28" onSave={(v) => onSave({ priceMxnFounder: Number(v) || 0 })} />
      </td>
      <td>
        <Field value={String(p.priceCrcNormal ?? 0)} number width="!w-28" onSave={(v) => onSave({ priceCrcNormal: Number(v) || 0 })} />
      </td>
      <td>
        <Field value={String(p.priceMxnNormal ?? 0)} number width="!w-28" onSave={(v) => onSave({ priceMxnNormal: Number(v) || 0 })} />
      </td>
      <td className="tnum text-ink-soft">{used}</td>
      <td>
        <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={p.active} onChange={(e) => onSave({ active: e.target.checked })} aria-label="Plan activo" />
      </td>
      <td>
        <button className="btn-ghost btn-sm" aria-label="Borrar plan" onClick={onDelete} disabled={used > 0} title={used > 0 ? 'Tiene sedes: desactívalo' : 'Borrar'}>
          <Trash2 size={14} />
        </button>
      </td>
    </tr>
  )
}

/** Campo que guarda solo si cambió, al salir o con Enter. */
function Field({ value, onSave, width, number, placeholder }: { value: string; onSave: (v: string) => void; width: string; number?: boolean; placeholder?: string }) {
  const [v, setV] = useState(value)
  const [prev, setPrev] = useState(value)
  if (value !== prev) {
    setPrev(value)
    setV(value)
  }
  return (
    <input
      className={`input ${width}`}
      type={number ? 'number' : 'text'}
      min={number ? 0 : undefined}
      placeholder={placeholder}
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== value && onSave(v)}
      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
    />
  )
}
