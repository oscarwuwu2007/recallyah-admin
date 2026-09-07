import type { ReactNode } from 'react'

interface CardProps {
  /** Título opcional en el borde superior. */
  title?: string
  /** Acción alineada a la derecha del título. */
  action?: ReactNode
  children: ReactNode
  className?: string
  /** Sin padding interno (para tablas a sangre). */
  flush?: boolean
}

export default function Card({ title, action, children, className = '', flush = false }: CardProps) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {title && (
        <header className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {action}
        </header>
      )}
      <div className={flush ? '' : 'p-4'}>{children}</div>
    </section>
  )
}

// Par etiqueta/valor para fichas de detalle. Reemplaza los <dl> sueltos.
export function DataRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="text-sm text-ink">{children}</dd>
    </div>
  )
}
