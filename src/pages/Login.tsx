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
    <div className="flex h-screen w-screen items-center justify-center bg-neutral-50 p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Recalia</h1>
          <p className="mt-1 text-sm text-neutral-500">Backoffice admin</p>
        </div>

        <form
          onSubmit={enviar}
          className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
        >
          <label className="block">
            <span className="text-xs font-medium text-neutral-500">Email</span>
            <div className="relative mt-1.5">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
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
            <span className="text-xs font-medium text-neutral-500">Contraseña</span>
            <div className="relative mt-1.5">
              <Lock
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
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
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 hover:text-neutral-600"
              >
                {verPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <div className="mt-2 min-h-5">
            {error && <span className="text-sm font-medium text-red-600">{error}</span>}
          </div>

          <button
            type="submit"
            disabled={!email.trim() || !password || cargando}
            className="btn-primary mt-2 flex h-11 w-full items-center justify-center gap-2 text-sm"
          >
            {cargando ? <LoaderCircle size={18} className="animate-spin" /> : 'Ingresar'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-neutral-400">
          Cualquier cuenta con sesión válida puede entrar; el permiso de admin se
          revisa recién al buscar un usuario.
        </p>
      </div>
    </div>
  )
}
