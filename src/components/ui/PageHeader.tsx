import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  /** Acciones alineadas a la derecha (botones, filtros). */
  actions?: ReactNode
  /** Contenido bajo el título (tabs, buscador). */
  children?: ReactNode
}

// Encabezado de página. Título grande y firme, estilo app.
export default function PageHeader({ title, description, actions, children }: PageHeaderProps) {
  return (
    <div className="mb-6 sm:mb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-bold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[32px]">
            {title}
          </h1>
          {description && (
            <p className="mt-1.5 max-w-xl text-sm text-ink-soft sm:mt-2 sm:text-[15px]">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-4 sm:mt-5">{children}</div>}
    </div>
  )
}
