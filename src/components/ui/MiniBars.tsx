interface Bar {
  label: string
  value: number
}

interface MiniBarsProps {
  data: Bar[]
  /** Alto del área de barras en px. */
  height?: number
  /** Mostrar el valor arriba de cada barra (solo series cortas). */
  showValues?: boolean
  /** Texto cuando toda la serie es 0. */
  emptyLabel?: string
}

// Barras minimalistas, sin librería ni ejes. Finas, tope redondeado, crecen
// desde abajo al aparecer. Solo 3 etiquetas: inicio, medio y fin.
export default function MiniBars({
  data,
  height = 128,
  showValues = false,
  emptyLabel = 'Sin datos en este período',
}: MiniBarsProps) {
  const max = Math.max(0, ...data.map((d) => d.value))
  const n = data.length
  const marks =
    n <= 4
      ? data.map((d) => d.label)
      : [data[0].label, data[Math.floor((n - 1) / 2)].label, data[n - 1].label]

  if (max === 0) {
    return (
      <div
        className="flex items-center justify-center text-sm text-ink-faint"
        style={{ height: height + 26 }}
      >
        {emptyLabel}
      </div>
    )
  }

  const barMax = showValues ? height - 18 : height

  return (
    <div className="w-full">
      <div className="flex items-end gap-[3px]" style={{ height }}>
        {data.map((d, i) => {
          const h = d.value === 0 ? 0 : Math.max(4, Math.round((d.value / max) * barMax))
          return (
            <div key={i} className="group flex flex-1 flex-col items-center justify-end gap-1">
              {showValues && (
                <span
                  className={`text-[10px] tnum ${d.value > 0 ? 'text-ink-soft' : 'text-transparent'}`}
                >
                  {d.value || 0}
                </span>
              )}
              {d.value > 0 && (
                <div
                  className="w-full max-w-[13px] rounded-full transition-colors group-hover:!bg-ink"
                  style={{ height: h, background: 'var(--accent)' }}
                  title={`${d.label}: ${d.value}`}
                />
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-2.5 flex justify-between text-[10px] tabular-nums text-ink-faint">
        {marks.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
    </div>
  )
}
