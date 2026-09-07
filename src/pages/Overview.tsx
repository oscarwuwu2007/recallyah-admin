import { Link } from 'react-router-dom'
import { ArrowRight, ScrollText, Users } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Metric, { SectionTitle } from '../components/ui/Metric'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getSummary } from '../lib/metrics'
import { formatNum } from '../lib/format'

export default function Overview() {
  const { token } = useAuth()
  const s = useAsync(() => getSummary(token!), [token])
  const d = s.data
  const n = (v: number | undefined) => (v === undefined ? undefined : formatNum(v))

  return (
    <div>
      <PageHeader title="Panel" description="El estado de Recallyah, en números reales." />

      {s.error && (
        <p className="mb-4 text-sm font-medium text-danger-text">{s.error}</p>
      )}

      <SectionTitle>Usuarios</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="Total" value={n(d?.users.total)} big />
        <Metric label="Nuevos · 3 días" value={n(d?.users.new3d)} />
        <Metric label="Nuevos · 7 días" value={n(d?.users.new7d)} />
        <Metric label="Nuevos · 30 días" value={n(d?.users.new30d)} />
      </div>

      <SectionTitle>Usuarios activos</SectionTitle>
      <div className="grid grid-cols-3 gap-2.5">
        <Metric label="Hoy" value={n(d?.active.today)} />
        <Metric label="7 días" value={n(d?.active.last7d)} />
        <Metric label="30 días" value={n(d?.active.last30d)} />
      </div>

      <SectionTitle>Pro</SectionTitle>
      <div className="grid grid-cols-3 gap-2.5">
        <Metric label="Total" value={n(d?.pro.total)} />
        <Metric label="Pagando" value={n(d?.pro.paid)} />
        <Metric label="Regalados" value={n(d?.pro.granted)} />
      </div>

      <SectionTitle>Hábitos</SectionTitle>
      <div className="grid grid-cols-3 gap-2.5">
        <Metric label="Hábitos creados" value={n(d?.content.habits)} />
        <Metric label="Veces completados" value={n(d?.content.completions)} />
        <Metric label="Notas" value={n(d?.content.notes)} />
      </div>

      <SectionTitle>Accesos rápidos</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <QuickLink to="/users" icon={Users} title="Buscar un usuario" line="Ver y administrar una cuenta." />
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
      className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="flex items-center gap-1 text-sm font-semibold text-ink">
          {title}
          <ArrowRight size={14} className="text-ink-faint transition-transform group-hover:translate-x-0.5" />
        </p>
        <p className="truncate text-xs text-ink-soft">{line}</p>
      </div>
    </Link>
  )
}
