import PageHeader from '../components/ui/PageHeader'
import MetricsTabs from '../components/ui/MetricsTabs'
import Metric, { SectionTitle } from '../components/ui/Metric'
import { LoadingBlock } from '../components/ui/Spinner'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { getEconomy } from '../lib/metrics'
import { formatNum, formatFecha } from '../lib/format'

export default function GCoins() {
  const { token } = useAuth()
  const e = useAsync(() => getEconomy(token!), [token])
  const d = e.data

  return (
    <div>
      <MetricsTabs />
      <PageHeader
        title="GCoins"
        description="La economía de monedas: cuántas circulan, se emiten y se gastan."
      />

      {e.error && <p className="mb-4 text-sm font-medium text-danger-text">{e.error}</p>}

      <SectionTitle>Circulación</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="geckcoin en circulación" value={d ? formatNum(d.circulation.geckcoin) : undefined} big />
        <Metric label="gcoin en circulación" value={d ? formatNum(d.circulation.gcoin) : undefined} big />
        <Metric
          label="geckcoin · emitido / gastado"
          value={d ? `${formatNum(d.totalIssued.geckcoin)} / ${formatNum(-d.totalSpent.geckcoin)}` : undefined}
        />
        <Metric
          label="gcoin · emitido / gastado"
          value={d ? `${formatNum(d.totalIssued.gcoin)} / ${formatNum(-d.totalSpent.gcoin)}` : undefined}
        />
      </div>

      <SectionTitle>Por motivo</SectionTitle>
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        {e.loading && !d ? (
          <LoadingBlock />
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Motivo</th>
                  <th>Moneda</th>
                  <th>Emitido</th>
                  <th>Gastado</th>
                  <th>Movimientos</th>
                </tr>
              </thead>
              <tbody>
                {(d?.byReason ?? []).map((r, i) => (
                  <tr key={i}>
                    <td className="whitespace-nowrap font-medium text-ink">{r.reason}</td>
                    <td className="text-ink-soft">{r.currency}</td>
                    <td className="whitespace-nowrap tnum text-done-text">{r.credited ? `+${formatNum(r.credited)}` : '—'}</td>
                    <td className="whitespace-nowrap tnum text-danger-text">{r.debited ? formatNum(r.debited) : '—'}</td>
                    <td className="tnum text-ink-soft">{r.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <SectionTitle>Movimientos recientes</SectionTitle>
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        {e.loading && !d ? (
          <LoadingBlock />
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Motivo</th>
                  <th>Moneda</th>
                  <th>Delta</th>
                </tr>
              </thead>
              <tbody>
                {(d?.recent ?? []).map((r, i) => (
                  <tr key={i}>
                    <td className="whitespace-nowrap tnum text-ink-soft">{formatFecha(r.createdAt)}</td>
                    <td className="whitespace-nowrap text-ink">{r.reason}</td>
                    <td className="text-ink-soft">{r.currency}</td>
                    <td className={`tnum ${r.delta >= 0 ? 'text-done-text' : 'text-danger-text'}`}>
                      {r.delta >= 0 ? `+${formatNum(r.delta)}` : formatNum(r.delta)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
