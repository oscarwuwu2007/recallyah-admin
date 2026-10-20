import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Metric, { SectionTitle } from '../components/ui/Metric'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getInicio } from '../lib/metrics'
import { formatNum } from '../lib/format'

const dayKey = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
const daysAgo = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return dayKey(d)
}

const PRESETS = [
  { label: 'Hoy', days: 0 },
  { label: '7 días', days: 6 },
  { label: '30 días', days: 29 },
]

// Métricas: números sencillos de uso de la app, con filtro de fechas.
export default function Metricas() {
  const { token } = useAuth()
  const [from, setFrom] = useState(daysAgo(6))
  const [to, setTo] = useState(daysAgo(0))
  const inicio = useAsync(() => getInicio(token!, from, to), [token, from, to])
  const d = inicio.data
  const n = (v: number | undefined) => (v === undefined ? undefined : formatNum(v))

  return (
    <div>
      <PageHeader title="Métricas" description="Cómo usa la gente la app, para mejorarla." />
      {inicio.error && <p className="mb-4 text-sm font-medium text-danger-text">{inicio.error}</p>}

      <SectionTitle>Usuarios activos</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        <Metric label="Hoy" value={n(d?.active.today)} big />
        <Metric label="Últimos 7 días" value={n(d?.active.last7d)} big />
        <Metric label="Últimos 30 días" value={n(d?.active.last30d)} big />
      </div>

      <SectionTitle>Por fechas</SectionTitle>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => {
          const on = from === daysAgo(p.days) && to === daysAgo(0)
          return (
            <button
              key={p.label}
              onClick={() => {
                setFrom(daysAgo(p.days))
                setTo(daysAgo(0))
              }}
              className={on ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            >
              {p.label}
            </button>
          )
        })}
        <label className="flex items-center gap-2 text-xs text-ink-soft">
          Desde
          <input type="date" className="input !w-auto !py-1.5" value={from} max={to} onChange={(e) => e.target.value && setFrom(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-xs text-ink-soft">
          Hasta
          <input type="date" className="input !w-auto !py-1.5" value={to} min={from} max={daysAgo(0)} onChange={(e) => e.target.value && setTo(e.target.value)} />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Usuarios nuevos" value={n(d?.range.newUsers)} />
        <Metric label="Usuarios activos" value={n(d?.range.activeUsers)} />
        <Metric
          label="Hábitos completados"
          value={n(d?.range.completions)}
          hint={d ? `${formatNum(d.range.usersWhoCompleted)} personas completaron al menos uno` : undefined}
        />
        <Metric
          label="Completados por usuario activo"
          value={d ? String(d.range.completionsPerActiveUser) : undefined}
          hint="promedio en estas fechas"
        />
      </div>

      <SectionTitle>Hábitos y límite del plan gratis</SectionTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric
          label="Hábitos por usuario"
          value={d ? String(d.habits.avgPerUser) : undefined}
          hint={d ? `${d.habits.avgPerUserWithHabits} entre quienes tienen alguno` : undefined}
        />
        <Metric
          label="Usuarios gratis que pasaron el límite"
          value={n(d?.overLimit.any)}
          hint={d ? `de ${formatNum(d.overLimit.freeUsers)} gratis` : undefined}
          big
        />
        <Metric
          label={`Pasaron en hábitos (más de ${d?.overLimit.limits.habit ?? 5})`}
          value={n(d?.overLimit.habits)}
        />
        <Metric
          label={`Pasaron en rutinas (más de ${d?.overLimit.limits.routine ?? 2}) o eventos (más de ${d?.overLimit.limits.event ?? 3})`}
          value={d ? `${formatNum(d.overLimit.routines)} · ${formatNum(d.overLimit.events)}` : undefined}
          hint="rutinas · eventos"
        />
      </div>
    </div>
  )
}
