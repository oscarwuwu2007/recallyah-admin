import PageHeader from '../components/ui/PageHeader'
import MetricsTabs from '../components/ui/MetricsTabs'
import Metric, { SectionTitle } from '../components/ui/Metric'
import MiniBars from '../components/ui/MiniBars'
import { LoadingBlock } from '../components/ui/Spinner'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getEngagement } from '../lib/metrics'
import { formatNum } from '../lib/format'

export default function Engagement() {
  const { token } = useAuth()
  const e = useAsync(() => getEngagement(token!), [token])
  const d = e.data
  const n = (v: number | undefined) => (v === undefined ? undefined : formatNum(v))

  return (
    <div>
      <MetricsTabs />
      <PageHeader title="Constancia" description="Constancia: rachas y hábitos." />

      {e.error && <p className="mb-4 text-sm font-medium text-danger-text">{e.error}</p>}

      <SectionTitle>Rachas</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="Racha promedio" value={d ? `${d.avgStreak} d` : undefined} />
        <Metric label="Racha máxima" value={d ? `${d.maxStreak} d` : undefined} />
        <Metric label="Con 7+ días" value={n(d?.usersWith7plus)} />
        <Metric label="Con 30+ días" value={n(d?.usersWith30plus)} />
      </div>

      <SectionTitle>Hábitos</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="Usuarios con 3+ días" value={n(d?.usersWith3plus)} />
        <Metric label="Hábitos por usuario" value={d ? String(d.avgHabitsPerUser) : undefined} />
        <Metric label="Hábitos creados" value={n(d?.habitsCreated)} />
        <Metric label="Veces completados" value={n(d?.habitsCompleted)} />
      </div>

      <SectionTitle>Distribución de rachas</SectionTitle>
      <div className="rounded-2xl border border-line bg-surface p-4">
        {e.loading && !d ? (
          <LoadingBlock />
        ) : (
          <MiniBars
            data={(d?.streakBuckets ?? []).map((b) => ({ label: `${b.label} d`, value: b.count }))}
            height={140}
            showValues
          />
        )}
      </div>
    </div>
  )
}
