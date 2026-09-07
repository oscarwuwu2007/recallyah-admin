import { useCallback, useEffect, useState } from 'react'
import * as api from '../../lib/api'
import { ApiError } from '../../lib/api'
import type {
  GeckoStatus,
  PetPhaseStatus,
  UserProfileSummary,
  UserSubscriptionStatus,
} from '../../lib/types'

interface Slice<T> {
  data: T | null
  error: string
}

export interface UserBundle {
  loading: boolean
  /** true si TODO falló (usuario inexistente / sin permiso en ninguno). */
  fatalError: string
  profile: Slice<UserProfileSummary>
  subscription: Slice<UserSubscriptionStatus>
  geckos: Slice<GeckoStatus[]>
  pet: Slice<PetPhaseStatus>
  reload: () => void
  setProfile: (v: UserProfileSummary) => void
  setSubscription: (v: UserSubscriptionStatus) => void
  setGeckos: (v: GeckoStatus[]) => void
  setPet: (v: PetPhaseStatus) => void
}

const msg = (r: PromiseRejectedResult) =>
  r.reason instanceof ApiError ? r.reason.message : 'Algo salió mal'

// Carga la ficha completa de un usuario. Calca la estrategia del backoffice
// anterior: los 4 GET van en paralelo con allSettled y cada sección guarda su
// propio error — un admin con un solo rol (admin:read pero no admin:billing)
// no debe perder TODA la vista porque /subscription devolvió 403.
export function useUserBundle(idOrEmail: string, token: string | null): UserBundle {
  const [loading, setLoading] = useState(true)
  const [nonce, setNonce] = useState(0)
  const [fatalError, setFatalError] = useState('')
  const [profile, setProfileSlice] = useState<Slice<UserProfileSummary>>({ data: null, error: '' })
  const [subscription, setSubSlice] = useState<Slice<UserSubscriptionStatus>>({ data: null, error: '' })
  const [geckos, setGeckosSlice] = useState<Slice<GeckoStatus[]>>({ data: null, error: '' })
  const [pet, setPetSlice] = useState<Slice<PetPhaseStatus>>({ data: null, error: '' })

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setFatalError('')
    const [p, s, g, pt] = await Promise.allSettled([
      api.getProfile(token, idOrEmail),
      api.getSubscription(token, idOrEmail),
      api.getGeckos(token, idOrEmail),
      api.getPet(token, idOrEmail),
    ])

    setProfileSlice(
      p.status === 'fulfilled' ? { data: p.value, error: '' } : { data: null, error: msg(p) },
    )
    setSubSlice(
      s.status === 'fulfilled' ? { data: s.value, error: '' } : { data: null, error: msg(s) },
    )
    setGeckosSlice(
      g.status === 'fulfilled' ? { data: g.value, error: '' } : { data: null, error: msg(g) },
    )
    setPetSlice(
      pt.status === 'fulfilled' ? { data: pt.value, error: '' } : { data: null, error: msg(pt) },
    )

    if (p.status === 'rejected' && s.status === 'rejected' && g.status === 'rejected') {
      setFatalError(msg(p))
    }
    setLoading(false)
  }, [idOrEmail, token])

  useEffect(() => {
    void load()
  }, [load, nonce])

  return {
    loading,
    fatalError,
    profile,
    subscription,
    geckos,
    pet,
    reload: () => setNonce((n) => n + 1),
    setProfile: (v) => setProfileSlice({ data: v, error: '' }),
    setSubscription: (v) => setSubSlice({ data: v, error: '' }),
    setGeckos: (v) => setGeckosSlice({ data: v, error: '' }),
    setPet: (v) => setPetSlice({ data: v, error: '' }),
  }
}
