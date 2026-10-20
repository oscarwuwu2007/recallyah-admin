import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Metric, { SectionTitle } from '../components/ui/Metric'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getMonetization } from '../lib/metrics'
import { getGymBoard, getGymLeads } from '../lib/api'
import { formatNum } from '../lib/format'

const usd = (n: number) => `$${n.toLocaleString('es-CR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

// Resumen: plata (solo dueño) y cómo van los gimnasios. Los números de uso están en Métricas.
export default function Overview() {
  const { token, isOwner } = useAuth()

  const money = useAsync(() => (isOwner ? getMonetization(token!) : Promise.resolve(null)), [token, isOwner])
  const gyms = useAsync(() => getGymBoard(token!), [token])
  const leads = useAsync(() => getGymLeads(token!), [token])
  const gl = gyms.data?.gyms
  const late = gl?.filter((g) => ['grace', 'readonly', 'suspended'].includes(g.billing.stage)).length
  const soon = gl?.filter((g) => g.billing.stage !== 'trial' && g.billing.stage !== 'suspended' && g.billing.overdueDays === 0 && g.billing.daysLeft <= 7).length
  const talking = leads.data?.filter((l) => ['contacted', 'replied', 'demo'].includes(l.status)).length
  const m = money.data
  const n = (v: number | undefined) => (v === undefined ? undefined : formatNum(v))

  const pagando = m?.users.paidPro
  const regaladosPanel = m?.regalados.panel
  const regaladosGym = m?.regalados.gym

  return (
    <div>
      <PageHeader title="Resumen" description="Plata y gimnasios de un vistazo." />

      {(money.error || gyms.error) && (
        <p className="mb-4 text-sm font-medium text-danger-text">{money.error || gyms.error}</p>
      )}

      {isOwner && (
        <>
          <SectionTitle>Ingresos</SectionTitle>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Metric
              label="Ingreso neto al mes"
              value={m ? usd(m.revenue.mrrNet) : undefined}
              hint={m ? `después de ${m.revenue.commissionPct}% de comisión` : undefined}
              big
            />
            <Metric
              label="Pro pagando (RevenueCat)"
              value={n(pagando)}
              hint={m ? `${formatNum(m.revenue.activePaidSubs)} suscripciones vigentes` : undefined}
              big
            />
            <Metric
              label="Pro regalados desde el panel"
              value={n(regaladosPanel)}
              hint="no cuentan como ingreso"
            />
            <Metric
              label="Pro de gimnasios"
              value={n(regaladosGym)}
              hint="canje gratis de 1 mes, aparte"
            />
          </div>
          {m && (
            <p className="mt-2 text-xs text-ink-faint">
              Ingreso total neto estimado: {usd(m.revenue.totalNetEstimate)} (suscripciones + compras de GCoins).
            </p>
          )}
        </>
      )}

      <SectionTitle>Gimnasios</SectionTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Go to="/gyms" label="Negocios" value={gl?.length} hint={gl ? `${gl.reduce((n, g) => n + g.activeMembers, 0)} clientes en total` : undefined} />
        <Go to="/gyms" label="Vencidos" value={late} hint="para cobrar ahora" alert={!!late} />
        <Go to="/gyms" label="Vencen esta semana" value={soon} hint="cobrar pronto" />
        <Go to="/seguimiento" label="En conversación" value={talking} hint="gimnasios que estamos contactando" />
      </div>
    </div>
  )
}

// Tarjeta de número que lleva a su sección.
function Go({ to, label, value, hint, alert }: { to: string; label: string; value: number | undefined; hint?: string; alert?: boolean }) {
  return (
    <Link
      to={to}
      className={`group rounded-2xl border bg-surface p-4 transition-colors hover:bg-surface-2 ${alert ? 'border-danger' : 'border-line'}`}
    >
      <div className="flex items-start justify-between">
        <p className="text-[30px] font-bold leading-none tracking-[-0.03em] text-ink tnum">{value ?? '…'}</p>
        <ArrowRight size={16} className="text-ink-faint transition-transform group-hover:translate-x-0.5" />
      </div>
      <p className="mt-2 text-xs font-medium leading-tight text-ink-soft">{label}</p>
      {hint && <p className="mt-1 text-[11px] leading-tight text-ink-faint">{hint}</p>}
    </Link>
  )
}
