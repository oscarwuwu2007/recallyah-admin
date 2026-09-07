import { useState } from 'react'
import Modal from '../Modal'
import Segmented from '../ui/Segmented'
import Spinner from '../ui/Spinner'
import { formatNum } from '../../lib/format'
import type { CoinCurrency } from '../../lib/types'

interface AdjustCoinsDialogProps {
  open: boolean
  onClose: () => void
  email: string
  balances: { geckcoin: number; gcoin: number }
  onSubmit: (currency: CoinCurrency, delta: number, reason: string) => Promise<void>
}

const MAX = 100000

// Ajuste manual de saldo. Sin escribir signos: se elige moneda, operación
// (sumar/restar) y una cantidad positiva. Muestra el saldo resultante en vivo.
export default function AdjustCoinsDialog({
  open,
  onClose,
  email,
  balances,
  onSubmit,
}: AdjustCoinsDialogProps) {
  const [currency, setCurrency] = useState<CoinCurrency>('geckcoin')
  const [mode, setMode] = useState<'add' | 'sub'>('add')
  const [amount, setAmount] = useState('100')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const amt = Number(amount)
  const current = balances[currency]
  const delta = mode === 'add' ? amt : -amt
  const resultado = current + delta

  const amountOk = Number.isInteger(amt) && amt > 0 && amt <= MAX
  const noNegativo = mode === 'add' || resultado >= 0
  const reasonOk = reason.trim().length >= 3
  const puede = amountOk && noNegativo && reasonOk && !enviando

  function reset() {
    setCurrency('geckcoin')
    setMode('add')
    setAmount('100')
    setReason('')
    setError('')
  }
  function cerrar() {
    reset()
    onClose()
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!puede) return
    setEnviando(true)
    setError('')
    try {
      await onSubmit(currency, delta, reason.trim())
      cerrar()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal')
    } finally {
      setEnviando(false)
    }
  }

  const verb = mode === 'add' ? 'Sumar' : 'Restar'

  return (
    <Modal open={open} onClose={cerrar} title="Ajustar monedas">
      <form onSubmit={enviar} className="space-y-4">
        <p className="text-sm text-ink-soft">
          Cuenta <span className="font-medium text-ink">{email}</span>
        </p>

        <div>
          <p className="eyebrow mb-1.5">Moneda</p>
          <Segmented
            options={[
              { id: 'geckcoin', label: 'geckcoin' },
              { id: 'gcoin', label: 'gcoin' },
            ]}
            value={currency}
            onChange={setCurrency}
          />
        </div>

        <div>
          <p className="eyebrow mb-1.5">Operación</p>
          <Segmented
            options={[
              { id: 'add', label: 'Sumar' },
              { id: 'sub', label: 'Restar' },
            ]}
            value={mode}
            onChange={setMode}
          />
        </div>

        <div>
          <p className="eyebrow mb-1.5">Cantidad</p>
          <div className="flex items-center rounded-xl border border-line-strong bg-surface focus-within:border-accent">
            <span className="pl-4 text-lg font-bold text-ink-faint">
              {mode === 'add' ? '+' : '−'}
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX}
              value={amount}
              onChange={(e) => {
                setError('')
                setAmount(e.target.value)
              }}
              className="w-full bg-transparent px-2 py-3 text-2xl font-bold tracking-tight text-ink tnum outline-none"
            />
            <span className="pr-4 text-xs font-medium text-ink-faint">{currency}</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3 text-sm">
          <span className="text-ink-soft">Saldo</span>
          <span className="tnum font-medium text-ink">
            {formatNum(current)}
            <span className="mx-2 text-ink-faint">→</span>
            <span className={!noNegativo ? 'text-danger-text' : undefined}>
              {formatNum(resultado)}
            </span>
          </span>
        </div>
        {!noNegativo && (
          <p className="-mt-2 text-xs font-medium text-danger-text">
            No puede quedar en negativo (hay {formatNum(current)} {currency}).
          </p>
        )}

        <div>
          <p className="eyebrow mb-1.5">Motivo</p>
          <textarea
            value={reason}
            onChange={(e) => {
              setError('')
              setReason(e.target.value)
            }}
            rows={2}
            maxLength={300}
            placeholder="Por qué se ajusta — queda en el registro"
            className="input-base resize-none"
          />
        </div>

        {error && <p className="text-sm font-medium text-danger-text">{error}</p>}

        <div className="flex gap-2 pt-1">
          <button type="button" onClick={cerrar} className="btn-secondary flex-1">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!puede}
            className={`flex-1 ${mode === 'sub' ? 'btn-danger-solid' : 'btn-primary'}`}
          >
            {enviando && <Spinner size={15} />}
            {verb} {amountOk ? formatNum(amt) : ''}
          </button>
        </div>
      </form>
    </Modal>
  )
}
