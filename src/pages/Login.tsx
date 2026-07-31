import { useState } from 'react'
import { Eye, EyeOff, LoaderCircle, Lock, Mail } from 'lucide-react'
import { useAuth } from '../data/auth'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [verPass, setVerPass] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password || cargando) return
    setCargando(true)
    setError('')
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal')
      setPassword('')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-bg p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-b-[3px] border-accent-deep bg-accent text-lg font-extrabold text-on-accent">
            R
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">Recalia</h1>
          <p className="eyebrow mt-1">Backoffice admin</p>
        </div>

        <form onSubmit={enviar} className="panel-card p-6">
          <label className="block">
            <span className="eyebrow">Email</span>
            <div className="relative mt-1.5">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setError('')
                  setEmail(e.target.value)
                }}
                autoFocus
                autoComplete="username"
                spellCheck={false}
                placeholder="vos@recalia.com"
                className="input-base pl-9"
              />
            </div>
          </label>

          <label className="mt-4 block">
            <span className="eyebrow">Contraseña</span>
            <div className="relative mt-1.5">
              <Lock
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
              />
              <input
                type={verPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setError('')
                  setPassword(e.target.value)
                }}
                autoComplete="current-password"
                placeholder="••••••••"
                className="input-base pl-9 pr-10"
              />
              <button
                type="button"
                onClick={() => setVerPass((v) => !v)}
                aria-label={verPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-faint hover:text-ink"
              >
                {verPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <div className="mt-2 min-h-5">
            {error && <span className="text-sm font-semibold text-danger-text">{error}</span>}
          </div>

          <button
            type="submit"
            disabled={!email.trim() || !password || cargando}
            className="btn-primary mt-2 h-11 w-full text-sm"
          >
            {cargando ? <LoaderCircle size={18} className="animate-spin" /> : 'Ingresar'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-ink-faint">
          Cualquier cuenta con sesión válida puede entrar; el permiso de admin se
          revisa recién al buscar un usuario.
        </p>
      </div>
    </div>
  )
}
