import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import Modal from './Modal'

interface SetPetPhaseModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (reason: string) => Promise<void>
  fase: 1 | 2 | 3
  geckoName: string
  email: string
}

// Mismos límites que SetPetPhaseDto en el backend (admin-pet.dto.ts): motivo
// de 3-300 caracteres. Calcado de GrantGeckoModal.
export default function SetPetPhaseModal({
  open,
  onClose,
  onSubmit,
  fase,
  geckoName,
  email,
}: SetPetPhaseModalProps) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const reasonValido = reason.trim().length >= 3

  function cerrar() {
    setReason('')
    setError('')
    onClose()
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!reasonValido || enviando) return
    setEnviando(true)
    setError('')
    try {
      await onSubmit(reason.trim())
      cerrar()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal open={open} onClose={cerrar} title={`${geckoName} · fase ${fase}`}>
      <form onSubmit={enviar}>
        <p className="mb-4 text-sm text-ink-soft">
          Cuenta: <span className="font-semibold text-ink">{email}</span>
        </p>
        <p className="mb-4 text-sm text-ink-soft">
          Este personaje va a quedar como el gecko activo de la cuenta.
        </p>

        <label className="block">
          <span className="eyebrow">Motivo</span>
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
          {error && <span className="text-sm font-semibold text-danger-text">{error}</span>}
        </div>

        <div className="mt-3 flex justify-end gap-2">
          <button type="button" onClick={cerrar} className="btn-ghost px-4 py-2 text-sm">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!reasonValido || enviando}
            className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
          >
            {enviando && <LoaderCircle size={16} className="animate-spin" />}
            Saltar a fase {fase}
          </button>
        </div>
      </form>
    </Modal>
  )
}
