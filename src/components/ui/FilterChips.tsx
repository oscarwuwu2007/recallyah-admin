interface FilterChipsProps<T extends string> {
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}

// Fila de filtros en pastillas. Reemplaza los <select> nativos: se ve igual en
// móvil y escritorio, y hace wrap solo.
export default function FilterChips<T extends string>({
  options,
  value,
  onChange,
}: FilterChipsProps<T>) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            value === o.id
              ? 'bg-accent text-on-accent'
              : 'border border-line-strong text-ink-soft hover:bg-surface-2'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
