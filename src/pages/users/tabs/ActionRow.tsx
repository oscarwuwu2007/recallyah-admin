import type { ReactNode } from 'react'

interface ActionRowProps {
  title: string
  description: string
  action: ReactNode
  /** Fila de acción destructiva — título en rojo. */
  destructive?: boolean
}

// Una acción administrativa: descripción a la izquierda, botón a la derecha.
// Las destructivas se distinguen por el color del título, no por un fondo.
export default function ActionRow({ title, description, action, destructive = false }: ActionRowProps) {
  return (
    <div className="flex flex-col items-start gap-2.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <div className="min-w-0">
        <p className={`text-sm font-medium ${destructive ? 'text-danger-text' : 'text-ink'}`}>
          {title}
        </p>
        <p className="mt-0.5 text-xs text-ink-soft">{description}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  )
}
