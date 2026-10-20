import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import MetricsTabs from '../components/ui/MetricsTabs'
import Metric, { SectionTitle } from '../components/ui/Metric'
import MiniBars from '../components/ui/MiniBars'
import { LoadingBlock } from '../components/ui/Spinner'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getGrowth } from '../lib/metrics'
import { formatNum } from '../lib/format'

const RANGES = [
  { id: 7, label: '7 días' },
  { id: 30, label: '30 días' },
  { id: 90, label: '90 días' },
  { id: 365, label: '1 año' },
]

function shortDate(iso: string) {
  const [, m, d] = iso.split('-')
  return `${d}/${m}`
}

export default function Analytics() {
  const { token } = useAuth()
  const [days, setDays] = useState(30)
  const g = useAsync(() => getGrowth(token!, days), [token, days])

  const series = g.data?.series ?? []
  const totalSignups = series.reduce((a, s) => a + s.signups, 0)
  const peakActive = series.reduce((a, s) => Math.max(a, s.activeUsers), 0)

  return (
    <div>
      <MetricsTabs />
      <PageHeader
        title="Crecimiento"
        description="Altas y usuarios activos en el tiempo."
        actions={
          <div className="flex gap-1 rounded-lg border border-line-strong p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setDays(r.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  days === r.id ? 'bg-surface-2 text-ink' : 'text-ink-faint hover:text-ink'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      {g.error && <p className="mb-4 text-sm font-medium text-danger-text">{g.error}</p>}

      <div className="grid grid-cols-3 gap-2.5">
        <Metric
          label={`Altas · ${days} días`}
          value={g.data ? formatNum(totalSignups) : undefined}
          big
        />
        <Metric
          label="Pico de activos/día"
          value={g.data ? formatNum(peakActive) : undefined}
        />
        <Metric
          label="Promedio activos/día"
          value={
            g.data && series.length
              ? formatNum(Math.round(series.reduce((a, s) => a + s.activeUsers, 0) / series.length))
              : undefined
          }
        />
      </div>

      <SectionTitle>Altas por día</SectionTitle>
      <div className="rounded-2xl border border-line bg-surface p-4">
        {g.loading && !g.data ? (
          <LoadingBlock />
        ) : (
          <MiniBars
            data={series.map((s) => ({ label: shortDate(s.date), value: s.signups }))}
            showValues={series.length <= 14}
          />
        )}
      </div>

      <SectionTitle>Usuarios activos por día</SectionTitle>
      <div className="rounded-2xl border border-line bg-surface p-4">
        {g.loading && !g.data ? (
          <LoadingBlock />
        ) : (
          <MiniBars
            data={series.map((s) => ({ label: shortDate(s.date), value: s.activeUsers }))}
            showValues={series.length <= 14}
          />
        )}
      </div>
    </div>
  )
}
