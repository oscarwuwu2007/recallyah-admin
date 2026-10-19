import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import MetricsTabs from '../components/ui/MetricsTabs'
import Metric, { SectionTitle } from '../components/ui/Metric'
import { LoadingBlock } from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getMonetization } from '../lib/metrics'
import { formatNum, formatFecha, SOURCE_LABEL } from '../lib/format'

const usd = (n: number) => `$${n.toLocaleString('es-CR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function Monetization() {
  const { token } = useAuth()
  const m = useAsync(() => getMonetization(token!), [token])
  const d = m.data

  return (
    <div>
      <MetricsTabs />
      <PageHeader
        title="Ingresos"
        description="Free vs. Pro, suscriptores e ingresos netos de la comisión de tienda."
        actions={
          <Link to="/gcoins" className="btn-secondary">
            Economía GCoins
          </Link>
        }
      />

      {m.error && <p className="mb-4 text-sm font-medium text-danger-text">{m.error}</p>}

      <SectionTitle>Usuarios</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric label="Free" value={d ? formatNum(d.users.free) : undefined} />
        <Metric label="Pro" value={d ? formatNum(d.users.pro) : undefined} big />
        <Metric label="Conversión" value={d ? `${d.users.conversionPct}%` : undefined} />
        <Metric
          label="Conversión pagada"
          value={d ? `${d.users.paidConversionPct}%` : undefined}
          hint={d ? `${d.users.paidPro} pagando · ${d.users.grantedPro} regalados` : undefined}
        />
      </div>

      <SectionTitle>Ingresos (estimado)</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric
          label="Total neto"
          value={d ? usd(d.revenue.totalNetEstimate) : undefined}
          hint={d ? `después de ${d.revenue.commissionPct}% de comisión` : undefined}
          big
        />
        <Metric
          label="MRR bruto"
          value={d ? usd(d.revenue.mrrGross) : undefined}
          hint={d ? `${d.revenue.activePaidSubs} subs × ${usd(d.revenue.proPriceUsd)}/mes` : undefined}
        />
        <Metric label="MRR neto" value={d ? usd(d.revenue.mrrNet) : undefined} />
        <Metric
          label="GCoins (IAP) neto"
          value={d ? usd(d.revenue.iapGcoinNet) : undefined}
          hint={d ? `bruto ${usd(d.revenue.iapGcoinGross)}` : undefined}
        />
      </div>
      {d && (
        <p className="mt-2 text-xs text-ink-faint">{d.revenue.note}</p>
      )}

      <SectionTitle>Suscriptores</SectionTitle>
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        {m.loading && !d ? (
          <LoadingBlock />
        ) : !d || d.subscribers.length === 0 ? (
          <EmptyState title="Sin suscripciones" />
        ) : (
          <>
            {/* Móvil */}
            <ul className="divide-y divide-line sm:hidden">
              {d.subscribers.map((s, i) => (
                <li key={i} className="space-y-1 p-3.5">
                  <p className="break-all text-sm font-medium text-ink">{s.email ?? '—'}</p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">
                    <span className={`badge ${s.source === 'manual' ? 'badge-neutral' : 'badge-done'}`}>
                      {SOURCE_LABEL[s.source]}
                    </span>
                    <span>{s.status}{!s.active && ' (inactiva)'}</span>
                  </p>
                  <p className="text-xs text-ink-faint">
                    {formatFecha(s.since)} → {formatFecha(s.expiresAt)}
                  </p>
                </li>
              ))}
            </ul>
            {/* Escritorio */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Origen</th>
                    <th>Estado</th>
                    <th>Desde</th>
                    <th>Vence</th>
                  </tr>
                </thead>
                <tbody>
                  {d.subscribers.map((s, i) => (
                    <tr key={i}>
                      <td className="text-ink">{s.email ?? '—'}</td>
                      <td>
                        <span
                          className={`badge ${s.source === 'manual' ? 'badge-neutral' : 'badge-done'}`}
                        >
                          {SOURCE_LABEL[s.source]}
                        </span>
                      </td>
                      <td className="text-ink-soft">
                        {s.status}
                        {!s.active && ' (inactiva)'}
                      </td>
                      <td className="whitespace-nowrap tnum text-ink-soft">{formatFecha(s.since)}</td>
                      <td className="whitespace-nowrap tnum text-ink-soft">{formatFecha(s.expiresAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
