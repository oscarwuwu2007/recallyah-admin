import { useEffect, useState } from 'react'
import { LoadingBlock } from '../../../components/ui/Spinner'
import SetPetPhaseDialog from '../../../components/admin/SetPetPhaseDialog'
import * as api from '../../../lib/api'
import { GECKO_LABEL, GECKO_TYPES } from '../../../lib/format'
import type { GeckoType } from '../../../lib/types'
import type { UserBundle } from '../useUserBundle'
import type { UserActionCtx } from './ctx'

export default function PetTab({ bundle, ctx }: { bundle: UserBundle; ctx: UserActionCtx }) {
  const { pet } = bundle
  const [personaje, setPersonaje] = useState<GeckoType>('princesa')
  const [faseModal, setFaseModal] = useState<1 | 2 | 3 | null>(null)

  useEffect(() => {
    if (pet.data?.tipo) setPersonaje(pet.data.tipo)
  }, [pet.data?.tipo])

  if (pet.error && !pet.data) {
    return <p className="text-sm font-medium text-danger-text">{pet.error}</p>
  }
  if (!pet.data) return <LoadingBlock />

  const p = pet.data
  const canAct = Boolean(ctx.userId)

  return (
    <div className="space-y-6">
      <div className="card p-4">
        <p className="eyebrow mb-2">Estado</p>
        <p className="text-sm text-ink">
          {p.eclosionado ? (
            <>
              <span className="font-medium">{GECKO_LABEL[p.tipo as GeckoType]}</span> · fase {p.fase}{' '}
              · <span className="tnum">{p.puntos} pts</span>
            </>
          ) : (
            'Huevo (sin eclosionar)'
          )}
        </p>
      </div>

      {canAct && (
        <section>
          <p className="eyebrow mb-2">Saltar a fase (testing)</p>
          <div className="card space-y-4 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-ink-faint">Personaje</span>
              {GECKO_TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => setPersonaje(t)}
                  className={`badge ${personaje === t ? 'badge-accent' : 'badge-neutral'}`}
                >
                  {GECKO_LABEL[t]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-ink-faint">Fase</span>
              {([1, 2, 3] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFaseModal(f)}
                  disabled={p.eclosionado && p.tipo === personaje && p.fase === f}
                  title={
                    p.eclosionado && p.tipo === personaje && p.fase === f
                      ? 'Ya está en esta fase'
                      : undefined
                  }
                  className="btn-secondary"
                >
                  Fase {f}
                </button>
              ))}
            </div>
            <p className="text-xs text-ink-faint">
              En cuentas con actividad real el próximo palomeo puede recalcular y pisar esto.
            </p>
          </div>
        </section>
      )}

      {ctx.userId && faseModal && (
        <SetPetPhaseDialog
          open
          onClose={() => setFaseModal(null)}
          email={ctx.email}
          fase={faseModal}
          geckoName={GECKO_LABEL[personaje]}
          onSubmit={async (reason) => {
            bundle.setPet(
              await api.setPetPhase(ctx.token!, ctx.userId!, faseModal, reason, personaje),
            )
          }}
        />
      )}
    </div>
  )
}
