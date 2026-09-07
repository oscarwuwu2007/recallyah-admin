import { DataRow } from '../../../components/ui/Card'
import { LoadingBlock } from '../../../components/ui/Spinner'
import { formatDia, formatFecha, formatNum, GECKO_LABEL } from '../../../lib/format'
import type { UserBundle } from '../useUserBundle'

export default function OverviewTab({ bundle }: { bundle: UserBundle }) {
  const { profile, subscription, geckos, pet } = bundle

  if (profile.error && !profile.data) {
    return <p className="text-sm font-medium text-danger-text">{profile.error}</p>
  }
  if (!profile.data) return <LoadingBlock />

  const p = profile.data
  const geckosOwned = geckos.data?.filter((g) => g.owned).length ?? null
  const subsCount = subscription.data?.subscriptions.length ?? null

  return (
    <div className="space-y-6">
      <div className="card p-4">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <DataRow label="Nombre">{p.name ?? '—'}</DataRow>
          <DataRow label="Registrado">
            <span className="tnum">{formatFecha(p.createdAt)}</span>
          </DataRow>
          <DataRow label="Última actividad">
            <span className="tnum">{formatDia(p.lastActivity)}</span>
          </DataRow>
          <DataRow label="Racha">
            <span className="tnum">{formatNum(p.streak)} días</span>
          </DataRow>
          <DataRow label="Eventos activos">
            <span className="tnum">{formatNum(p.activeItems)}</span>
          </DataRow>
          <DataRow label="Monedas">
            <span className="tnum">
              {formatNum(p.coins.geckcoin)} geckcoin · {formatNum(p.coins.gcoin)} gcoin
            </span>
          </DataRow>
        </dl>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <MiniStat label="Suscripciones" value={subsCount === null ? '—' : String(subsCount)} />
        <MiniStat
          label="Personajes"
          value={geckosOwned === null ? '—' : `${geckosOwned} / 3`}
        />
        <MiniStat
          label="Mascota"
          value={
            !pet.data
              ? '—'
              : pet.data.eclosionado
                ? `${GECKO_LABEL[pet.data.tipo!]} · fase ${pet.data.fase}`
                : 'Huevo'
          }
        />
      </div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <p className="text-xs text-ink-faint">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value}</p>
    </div>
  )
}
