import { useEffect, useState } from 'react'

// Devuelve `value` con un retardo: mientras el usuario tipea rápido no dispara.
export function useDebounced<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return debounced
}
