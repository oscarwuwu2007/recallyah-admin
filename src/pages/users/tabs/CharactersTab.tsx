import { useState } from 'react'
import { LoadingBlock } from '../../../components/ui/Spinner'
import GrantGeckoDialog from '../../../components/admin/GrantGeckoDialog'
import ReasonDialog from '../../../components/admin/ReasonDialog'
import * as api from '../../../lib/api'
import { GECKO_LABEL } from '../../../lib/format'
import { comoConsiguioGecko, geckoRevokeBlock } from '../revokeBlocks'
import type { GeckoType } from '../../../lib/types'
import type { UserBundle } from '../useUserBundle'
import type { UserActionCtx } from './ctx'

export default function CharactersTab({ bundle, ctx }: { bundle: UserBundle; ctx: UserActionCtx }) {
  const { geckos } = bundle
  const [grantTipo, setGrantTipo] = useState<GeckoType | null>(null)
  const [revokeTipo, setRevokeTipo] = useState<GeckoType | null>(null)

  if (geckos.error && !geckos.data) {
    return <p className="text-sm font-medium text-danger-text">{geckos.error}</p>
  }
  if (!geckos.data) return <LoadingBlock />

  const canAct = Boolean(ctx.userId)

  return (
    <div className="space-y-6">
      <p className="eyebrow">Personajes (geckos)</p>
      <div className="card divide-y divide-line">
        {geckos.data.map((g) => {
          const block = geckoRevokeBlock(g)
          return (
            <div
              key={g.type}
              className="flex flex-col items-start gap-2.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-ink">{GECKO_LABEL[g.type]}</span>
                <span
                  className={`badge ${
                    g.source === 'purchase'
                      ? 'badge-done'
                      : g.source === 'manual'
                        ? 'badge-accent'
                        : 'badge-neutral'
                  }`}
                >
                  {comoConsiguioGecko(g)}
                </span>
              </div>
              {canAct && (
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => setGrantTipo(g.type)}
                    disabled={g.owned}
                    title={g.owned ? 'Ya tiene este personaje' : undefined}
                    className="btn-secondary"
                  >
                    Dar
                  </button>
                  <button
                    onClick={() => setRevokeTipo(g.type)}
                    disabled={Boolean(block)}
                    title={block ?? undefined}
                    className="btn-danger"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {ctx.userId && grantTipo && (
        <GrantGeckoDialog
          open
          onClose={() => setGrantTipo(null)}
          email={ctx.email}
          geckoName={GECKO_LABEL[grantTipo]}
          onSubmit={async (reason) => {
            bundle.setGeckos(await api.grantGecko(ctx.token!, ctx.userId!, grantTipo, reason))
          }}
        />
      )}
      {ctx.userId && revokeTipo && (
        <ReasonDialog
          open
          onClose={() => setRevokeTipo(null)}
          title={`Quitar ${GECKO_LABEL[revokeTipo]}`}
          email={ctx.email}
          note="Solo revoca lo otorgado manualmente. Queda registrado en la auditoría."
          reasonRequired={false}
          destructive
          submitLabel="Quitar"
          onSubmit={async (reason) => {
            bundle.setGeckos(
              await api.revokeGecko(ctx.token!, ctx.userId!, revokeTipo, reason || undefined),
            )
          }}
        />
      )}
    </div>
  )
}
