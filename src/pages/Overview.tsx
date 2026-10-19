import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Dumbbell, ScrollText, Users } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Metric from '../components/ui/Metric'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getSummary } from '../lib/metrics'
import { formatNum } from '../lib/format'

// Inicio: cuatro números que importan y accesos directos. El detalle vive en Métricas.
export default function Overview() {
  const { token } = useAuth()
  const s = useAsync(() => getSummary(token!), [token])
  const d = s.data
  const n = (v: number | undefined) => (v === undefined ? undefined : formatNum(v))

  return (
    <div>
      <PageHeader title="Inicio" description="Cómo va Recallyah hoy." />

      {s.error && <p className="mb-4 text-sm font-medium text-danger-text">{s.error}</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Usuarios" value={n(d?.users.total)} hint={d ? `+${formatNum(d.users.new7d)} esta semana` : undefined} big />
        <Metric label="Activos en 7 días" value={n(d?.active.last7d)} hint={d ? `${formatNum(d.active.today)} hoy` : undefined} big />
        <Metric
          label="Usuarios Pro"
          value={n(d?.pro.total)}
          hint={d ? `${formatNum(d.pro.paid)} pagando · ${formatNum(d.pro.granted)} regalados` : undefined}
          big
        />
        <Metric label="Hábitos completados" value={n(d?.content.completions)} hint={d ? `${formatNum(d.content.habits)} hábitos creados` : undefined} big />
      </div>

      <h2 className="mb-3 mt-10 text-base font-bold text-ink">¿Qué quiere hacer?</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <QuickLink to="/users" icon={Users} title="Buscar un usuario" line="Ver y administrar una cuenta." />
        <QuickLink to="/gyms" icon={Dumbbell} title="Gimnasios" line="Quién entró, en qué etapa va y su cobro." />
        <QuickLink to="/analytics" icon={BarChart3} title="Métricas" line="Crecimiento, constancia e ingresos." />
        <QuickLink to="/audit-log" icon={ScrollText} title="Registro de cambios" line="Quién tocó qué en el panel." />
      </div>
    </div>
  )
}

function QuickLink({
  to,
  icon: Icon,
  title,
  line,
}: {
  to: string
  icon: typeof Users
  title: string
  line: string
}) {
  return (
    <Link
      to={to}
      className="group flex min-w-0 items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-soft transition-colors hover:bg-surface-2"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <Icon size={21} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-bold text-ink">{title}</p>
        <p className="truncate text-sm text-ink-soft">{line}</p>
      </div>
      <ArrowRight size={17} className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
