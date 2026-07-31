import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import Modal from './Modal'

interface GrantProModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (durationDays: number, reason: string) => Promise<void>
  email: string
}

// Mismos límites que GrantProDto en el backend (admin-billing.dto.ts): 1-365
// días y motivo de 3-300 caracteres. Validar acá evita un viaje al servidor
// solo para enterarse de que el motivo estaba vacío.
export default function GrantProModal({ open, onClose, onSubmit, email }: GrantProModalProps) {
  const [durationDays, setDurationDays] = useState('30')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const dias = Number(durationDays)
  const diasValido = Number.isInteger(dias) && dias >= 1 && dias <= 365
  const reasonValido = reason.trim().length >= 3

  function cerrar() {
    setDurationDays('30')
    setReason('')
    setError('')
    onClose()
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!diasValido || !reasonValido || enviando) return
    setEnviando(true)
    setError('')
    try {
      await onSubmit(dias, reason.trim())
      cerrar()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal open={open} onClose={cerrar} title="Dar Pro">
      <form onSubmit={enviar}>
        <p className="mb-4 text-sm text-neutral-500">
          Cuenta: <span className="font-medium text-neutral-800">{email}</span>
        </p>

        <label className="block">
          <span className="text-xs font-medium text-neutral-500">Días</span>
          <input
            type="number"
            min={1}
            max={365}
            value={durationDays}
            onChange={(e) => {
              setError('')
              setDurationDays(e.target.value)
            }}
            className="input-base mt-1.5"
          />
        </label>

        <label className="mt-4 block">
          <span className="text-xs font-medium text-neutral-500">Motivo</span>
          <textarea
            value={reason}
            onChange={(e) => {
              setError('')
              setReason(e.target.value)
            }}
            rows={3}
            maxLength={300}
            placeholder="Por qué se otorga (queda en el registro de auditoría)"
            className="input-base mt-1.5 resize-none"
          />
        </label>

        <div className="mt-2 min-h-5">
          {error && <span className="text-sm font-medium text-red-600">{error}</span>}
        </div>

        <div className="mt-3 flex justify-end gap-2">
          <button type="button" onClick={cerrar} className="btn-ghost px-4 py-2 text-sm">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!diasValido || !reasonValido || enviando}
            className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
          >
            {enviando && <LoaderCircle size={16} className="animate-spin" />}
            Dar Pro
          </button>
        </div>
      </form>
    </Modal>
  )
}
