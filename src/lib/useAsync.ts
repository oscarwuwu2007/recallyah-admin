import { useCallback, useEffect, useState } from 'react'
import { ApiError } from './api'

interface AsyncState<T> {
  data: T | undefined
  error: string | undefined
  loading: boolean
  /** Vuelve a ejecutar la promesa. */
  reload: () => void
  /** Reemplaza el dato en memoria sin ir al servidor (tras una mutación). */
  set: (next: T) => void
}

// Carga declarativa para las páginas del panel: ejecuta `fn` al montar y cuando
// cambian las `deps`, y expone loading/error/reload. Cancela resultados viejos
// si el componente se re-dispara antes de que resuelva.
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<string | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [nonce, setNonce] = useState(0)

  // fn se recrea en cada render; las deps explícitas son la fuente de verdad.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps)

  useEffect(() => {
    let vivo = true
    setLoading(true)
    setError(undefined)
    run()
      .then((res) => vivo && setData(res))
      .catch((e) => {
        if (!vivo) return
        setData(undefined)
        setError(e instanceof ApiError ? e.message : 'Algo salió mal')
      })
      .finally(() => vivo && setLoading(false))
    return () => {
      vivo = false
    }
  }, [run, nonce])

  return {
    data,
    error,
    loading,
    reload: () => setNonce((n) => n + 1),
    set: setData,
  }
}
