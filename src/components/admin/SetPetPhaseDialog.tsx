import ReasonDialog from './ReasonDialog'

interface SetPetPhaseDialogProps {
  open: boolean
  onClose: () => void
  email: string
  fase: 1 | 2 | 3
  geckoName: string
  onSubmit: (reason: string) => Promise<void>
}

export default function SetPetPhaseDialog({
  open,
  onClose,
  email,
  fase,
  geckoName,
  onSubmit,
}: SetPetPhaseDialogProps) {
  return (
    <ReasonDialog
      open={open}
      onClose={onClose}
      title={`${geckoName} · fase ${fase}`}
      email={email}
      note={
        <>
          {geckoName} queda como el gecko activo de la cuenta. En cuentas con
          actividad real, el próximo palomeo puede recalcular y pisar este avance.
        </>
      }
      submitLabel={`Saltar a fase ${fase}`}
      onSubmit={onSubmit}
    />
  )
}
