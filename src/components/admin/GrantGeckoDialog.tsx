import ReasonDialog from './ReasonDialog'

interface GrantGeckoDialogProps {
  open: boolean
  onClose: () => void
  email: string
  geckoName: string
  onSubmit: (reason: string) => Promise<void>
}

// Sin campo de días: el gecko es un desbloqueo permanente, no una suscripción.
export default function GrantGeckoDialog({
  open,
  onClose,
  email,
  geckoName,
  onSubmit,
}: GrantGeckoDialogProps) {
  return (
    <ReasonDialog
      open={open}
      onClose={onClose}
      title={`Dar ${geckoName}`}
      email={email}
      note="Se registra como UserItem source=manual. Solo se puede revocar lo otorgado así (nunca una compra con monedas)."
      submitLabel={`Dar ${geckoName}`}
      onSubmit={onSubmit}
    />
  )
}
