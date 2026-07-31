import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import Modal from './Modal'
import type { CoinCurrency } from '../lib/types'

interface AdjustCoinsModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (currency: CoinCurrency, delta: number, reason: string) => Promise<void>
  email: string
}

// Mismos límites que AdjustCoinsDto en el backend (admin-coins.dto.ts): delta
// entero no-cero entre -100000 y 100000, motivo de 3-300 caracteres.
export default function AdjustCoinsModal({ open, onClose, onSubmit, email }: AdjustCoinsModalProps) {
  const [currency, setCurrency] = useState<CoinCurrency>('geckcoin')
  const [delta, setDelta] = useState('100')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const n = Number(delta)
  const deltaValido = Number.isInteger(n) && n !== 0 && n >= -100000 && n <= 100000
  const reasonValido = reason.trim().length >= 3

  function cerrar() {
    setDelta('100')
    setReason('')
    setError('')
    onClose()
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!deltaValido || !reasonValido || enviando) return
    setEnviando(true)
    setError('')
    try {
      await onSubmit(currency, n, reason.trim())
      cerrar()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal open={open} onClose={cerrar} title="Ajustar monedas">
      <form onSubmit={enviar}>
        <p className="mb-4 text-sm text-ink-soft">
          Cuenta: <span className="font-semibold text-ink">{email}</span>
        </p>

        <label className="block">
          <span className="eyebrow">Moneda</span>
          <div className="mt-1.5 flex gap-2">
            {(['geckcoin', 'gcoin'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`badge ${currency === c ? 'badge-accent' : 'badge-neutral'}`}
              >
                {c}
              </button>
            ))}
          </div>
        </label>

        <label className="mt-4 block">
          <span className="eyebrow">Cantidad (negativo para descontar)</span>
          <input
            type="number"
            step={1}
            value={delta}
            onChange={(e) => {
              setError('')
              setDelta(e.target.value)
            }}
            className="input-base mt-1.5"
          />
        </label>

        <label className="mt-4 block">
          <span className="eyebrow">Motivo</span>
          <textarea
            value={reason}
            onChange={(e) => {
              setError('')
              setReason(e.target.value)
            }}
            rows={3}
            maxLength={300}
            placeholder="Por qué se ajusta (queda en el registro de auditoría)"
            className="input-base mt-1.5 resize-none"
          />
        </label>

        <div className="mt-2 min-h-5">
          {error && <span className="text-sm font-semibold text-danger-text">{error}</span>}
        </div>

        <div className="mt-3 flex justify-end gap-2">
          <button type="button" onClick={cerrar} className="btn-ghost px-4 py-2 text-sm">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!deltaValido || !reasonValido || enviando}
            className="btn-primary px-4 py-2 text-sm"
          >
            {enviando && <LoaderCircle size={16} className="animate-spin" />}
            {n > 0 ? 'Recargar' : 'Descontar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
