import { LoaderCircle } from 'lucide-react'

export default function Spinner({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <LoaderCircle size={size} className={`animate-spin ${className}`} />
}

// Bloque centrado para estados de carga de página/sección.
export function LoadingBlock({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-ink-faint">
      <Spinner />
      {label}
    </div>
  )
}
