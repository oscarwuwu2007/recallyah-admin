import { useState } from 'react'
import ReasonDialog from './ReasonDialog'

interface GrantProDialogProps {
  open: boolean
  onClose: () => void
  email: string
  onSubmit: (durationDays: number, reason: string) => Promise<void>
}

// Límites calcados de GrantProDto (backend): 1–365 días, motivo 3–300.
export default function GrantProDialog({ open, onClose, email, onSubmit }: GrantProDialogProps) {
  const [durationDays, setDurationDays] = useState('30')
  const dias = Number(durationDays)
  const diasValido = Number.isInteger(dias) && dias >= 1 && dias <= 365

  return (
    <ReasonDialog
      open={open}
      onClose={() => {
        setDurationDays('30')
        onClose()
      }}
      title="Dar Pro"
      email={email}
      note="Crea o renueva una suscripción manual. Nunca toca una compra real de Apple/Google."
      submitLabel={diasValido ? `Dar Pro · ${dias} días` : 'Dar Pro'}
      extraValid={diasValido}
      onSubmit={(reason) => onSubmit(dias, reason)}
    >
      <div>
        <p className="eyebrow mb-1.5">Duración (días)</p>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={365}
          value={durationDays}
          onChange={(e) => setDurationDays(e.target.value)}
          className="input-base"
        />
      </div>
    </ReasonDialog>
  )
}
