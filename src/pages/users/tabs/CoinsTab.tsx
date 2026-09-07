import { useState } from 'react'
import { LoadingBlock } from '../../../components/ui/Spinner'
import AdjustCoinsDialog from '../../../components/admin/AdjustCoinsDialog'
import * as api from '../../../lib/api'
import { formatNum } from '../../../lib/format'
import type { UserBundle } from '../useUserBundle'
import type { UserActionCtx } from './ctx'

export default function CoinsTab({ bundle, ctx }: { bundle: UserBundle; ctx: UserActionCtx }) {
  const { profile } = bundle
  const [open, setOpen] = useState(false)

  if (profile.error && !profile.data) {
    return <p className="text-sm font-medium text-danger-text">{profile.error}</p>
  }
  if (!profile.data) return <LoadingBlock />

  const coins = profile.data.coins
  const canAct = Boolean(ctx.userId)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-[26px] font-bold leading-none tracking-[-0.03em] text-ink tnum">
            {formatNum(coins.geckcoin)}
          </p>
          <p className="mt-2 text-xs font-medium text-ink-soft">geckcoin</p>
          <p className="mt-0.5 text-[11px] text-ink-faint">Se gana con constancia</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-[26px] font-bold leading-none tracking-[-0.03em] text-ink tnum">
            {formatNum(coins.gcoin)}
          </p>
          <p className="mt-2 text-xs font-medium text-ink-soft">gcoin</p>
          <p className="mt-0.5 text-[11px] text-ink-faint">Se compra con plata real</p>
        </div>
      </div>

      <button
        onClick={() => setOpen(true)}
        disabled={!canAct}
        className="btn-primary w-full py-3 sm:w-auto"
      >
        Ajustar saldo
      </button>

      <p className="text-xs text-ink-faint">
        El historial de movimientos se va a poder ver acá más adelante.
      </p>

      {ctx.userId && (
        <AdjustCoinsDialog
          open={open}
          onClose={() => setOpen(false)}
          email={ctx.email}
          balances={coins}
          onSubmit={async (currency, delta, reason) => {
            const balances = await api.adjustCoins(ctx.token!, ctx.userId!, currency, delta, reason)
            if (bundle.profile.data) {
              bundle.setProfile({ ...bundle.profile.data, coins: balances })
            }
          }}
        />
      )}
    </div>
  )
}
