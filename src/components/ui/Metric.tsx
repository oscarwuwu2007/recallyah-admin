import type { ReactNode } from 'react'
import Spinner from './Spinner'

interface MetricProps {
  label: string
  /** Valor formateado. `undefined` = cargando. */
  value: ReactNode | undefined
  hint?: string
  /** Resalta el número (dato principal de la pantalla). */
  big?: boolean
}

// Tarjeta de métrica: número grande primero, etiqueta debajo. Estilo app.
export default function Metric({ label, value, hint, big = false }: MetricProps) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p
        className={`font-bold leading-none tracking-[-0.03em] text-ink tnum ${
          big ? 'text-[30px]' : 'text-[26px]'
        }`}
      >
        {value === undefined ? <Spinner size={18} className="text-ink-faint" /> : value}
      </p>
      <p className="mt-2 text-xs font-medium leading-tight text-ink-soft">{label}</p>
      {hint && <p className="mt-1 text-[11px] leading-tight text-ink-faint">{hint}</p>}
    </div>
  )
}

// Título de sección dentro de una página.
export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-3 mt-8 text-sm font-semibold text-ink first:mt-0">{children}</h2>
  )
}
