import { useState } from 'react'
import { LoadingBlock } from '../../../components/ui/Spinner'
import GrantProDialog from '../../../components/admin/GrantProDialog'
import ReasonDialog from '../../../components/admin/ReasonDialog'
import * as api from '../../../lib/api'
import { formatFecha, SOURCE_LABEL } from '../../../lib/format'
import { proRevokeBlock } from '../revokeBlocks'
import type { UserBundle } from '../useUserBundle'
import type { UserActionCtx } from './ctx'
import ActionRow from './ActionRow'

export default function SubscriptionTab({
  bundle,
  ctx,
}: {
  bundle: UserBundle
  ctx: UserActionCtx
}) {
  const { subscription } = bundle
  const [grantOpen, setGrantOpen] = useState(false)
  const [revokeOpen, setRevokeOpen] = useState(false)

  if (subscription.error && !subscription.data) {
    return <p className="text-sm font-medium text-danger-text">{subscription.error}</p>
  }
  if (!subscription.data) return <LoadingBlock />

  const sub = subscription.data
  const block = proRevokeBlock(sub)
  const canAct = Boolean(ctx.userId)

  return (
    <div className="space-y-6">
      <div className="card overflow-hidden">
        <header className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">Suscripciones</h2>
          <span className={`badge ${sub.isPro ? 'badge-done' : 'badge-neutral'}`}>
            {sub.isPro ? `Pro · ${sub.proSource ?? 'activo'}` : 'Free'}
          </span>
        </header>
        {sub.subscriptions.length === 0 ? (
          <p className="px-4 py-4 text-sm text-ink-soft">
            Sin registro de suscripción
            {sub.proSource === 'grant' ? ' (Pro asignado por fuera del backoffice).' : '.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Origen</th>
                  <th>Plataforma</th>
                  <th>Estado</th>
                  <th>Renovación</th>
                  <th>Vence</th>
                  <th>Actualizada</th>
                </tr>
              </thead>
              <tbody>
                {sub.subscriptions.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span
                        className={`badge ${s.source === 'manual' ? 'badge-accent' : 'badge-done'}`}
                      >
                        {SOURCE_LABEL[s.source]}
                      </span>
                    </td>
                    <td className="text-ink-soft">{s.platform}</td>
                    <td className="text-ink-soft">{s.status}</td>
                    <td className="text-ink-soft">{s.autoRenewing ? 'auto' : 'no'}</td>
                    <td className="whitespace-nowrap tnum text-ink-soft">{formatFecha(s.expiresAt)}</td>
                    <td className="whitespace-nowrap tnum text-ink-soft">{formatFecha(s.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <section>
        <p className="eyebrow mb-2">Acciones</p>
        <div className="card divide-y divide-line">
          <ActionRow
            title="Dar Pro"
            description="Crea o renueva una suscripción manual (1–365 días)."
            action={
              <button
                onClick={() => setGrantOpen(true)}
                disabled={!canAct}
                className="btn-primary"
              >
                Dar Pro
              </button>
            }
          />
          <ActionRow
            title="Quitar Pro"
            description={block ?? 'Expira el Pro manual. No toca compras reales de Apple/Google.'}
            destructive
            action={
              <button
                onClick={() => setRevokeOpen(true)}
                disabled={!canAct || Boolean(block)}
                title={block ?? undefined}
                className="btn-danger"
              >
                Quitar Pro
              </button>
            }
          />
        </div>
      </section>

      {ctx.userId && (
        <>
          <GrantProDialog
            open={grantOpen}
            onClose={() => setGrantOpen(false)}
            email={ctx.email}
            onSubmit={async (days, reason) => {
              bundle.setSubscription(await api.grantPro(ctx.token!, ctx.userId!, days, reason))
            }}
          />
          <ReasonDialog
            open={revokeOpen}
            onClose={() => setRevokeOpen(false)}
            title="Quitar Pro"
            email={ctx.email}
            note="Expira la suscripción manual. Queda registrado en la auditoría."
            reasonRequired={false}
            destructive
            submitLabel="Quitar Pro"
            onSubmit={async (reason) => {
              bundle.setSubscription(
                await api.revokePro(ctx.token!, ctx.userId!, reason || undefined),
              )
            }}
          />
        </>
      )}
    </div>
  )
}
