import { useState } from 'react'
import type { ReactNode } from 'react'
import Modal from '../Modal'
import Spinner from '../ui/Spinner'

interface ReasonDialogProps {
  open: boolean
  onClose: () => void
  title: string
  /** Cuenta afectada, se muestra arriba. */
  email: string
  /** Aviso opcional sobre lo que hace la acción. */
  note?: ReactNode
  /** Campos propios de la acción, sobre el motivo. */
  children?: ReactNode
  /** El motivo es obligatorio salvo que se diga lo contrario (revokes). */
  reasonRequired?: boolean
  /** Texto del botón de confirmar. */
  submitLabel: string
  /** Acción destructiva → botón rojo. */
  destructive?: boolean
  /** El padre valida sus propios campos; si es false, no deja enviar. */
  extraValid?: boolean
  onSubmit: (reason: string) => Promise<void>
}

// Base común de las acciones administrativas: campo "motivo" 3–300, estado
// enviando/error y submit, una sola vez.
export default function ReasonDialog({
  open,
  onClose,
  title,
  email,
  note,
  children,
  reasonRequired = true,
  submitLabel,
  destructive = false,
  extraValid = true,
  onSubmit,
}: ReasonDialogProps) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const reasonValido = reasonRequired ? reason.trim().length >= 3 : true
  const puedeEnviar = reasonValido && extraValid && !enviando

  function cerrar() {
    setReason('')
    setError('')
    onClose()
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!puedeEnviar) return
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
    <Modal open={open} onClose={cerrar} title={title}>
      <form onSubmit={enviar} className="space-y-4">
        <p className="text-sm text-ink-soft">
          Cuenta <span className="font-medium text-ink">{email}</span>
        </p>

        {note && (
          <div className="rounded-xl bg-surface-2 px-3.5 py-2.5 text-xs leading-relaxed text-ink-soft">
            {note}
          </div>
        )}

        {children}

        <div>
          <p className="eyebrow mb-1.5">Motivo{reasonRequired ? '' : ' (opcional)'}</p>
          <textarea
            value={reason}
            onChange={(e) => {
              setError('')
              setReason(e.target.value)
            }}
            rows={2}
            maxLength={300}
            placeholder="Queda en el registro de auditoría"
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
            disabled={!puedeEnviar}
            className={`flex-1 ${destructive ? 'btn-danger-solid' : 'btn-primary'}`}
          >
            {enviando && <Spinner size={15} />}
            {submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  )
}
