interface SegmentedProps<T extends string> {
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
  className?: string
}

// Control segmentado: opciones de ancho igual dentro de una cápsula, una activa.
export default function Segmented<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: SegmentedProps<T>) {
  return (
    <div
      className={`flex rounded-xl border border-line-strong bg-surface-2 p-1 ${className}`}
    >
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              on ? 'bg-surface text-ink shadow-soft' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
