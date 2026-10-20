import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../data/auth'
import Spinner from '../components/ui/Spinner'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState(import.meta.env.DEV ? ((import.meta.env.VITE_DEV_LOGIN_EMAIL as string | undefined) ?? '') : '')
  const [password, setPassword] = useState(import.meta.env.DEV ? ((import.meta.env.VITE_DEV_LOGIN_PASSWORD as string | undefined) ?? '') : '')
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
      <div className="w-full max-w-[340px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <img src="/logo.png" alt="Recallyah" className="h-16 w-16" />
          <p className="mt-3 text-lg font-bold tracking-tight text-ink">Recallyah</p>
          <p className="text-[11px] font-medium uppercase tracking-wide text-ink-faint">Admin</p>
        </div>

        <form onSubmit={enviar} className="card p-5">
          <label className="block">
            <span className="eyebrow">Email</span>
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
              placeholder="correo@recallyah.com"
              className="input-base mt-1.5"
            />
          </label>

          <label className="mt-4 block">
            <span className="eyebrow">Contraseña</span>
            <div className="relative mt-1.5">
              <input
                type={verPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setError('')
                  setPassword(e.target.value)
                }}
                autoComplete="current-password"
                placeholder="••••••••"
                className="input-base pr-10"
              />
              <button
                type="button"
                onClick={() => setVerPass((v) => !v)}
                aria-label={verPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-faint hover:text-ink"
              >
                {verPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </label>

          <div className="mt-2 min-h-5">
            {error && <span className="text-sm font-medium text-danger-text">{error}</span>}
          </div>

          <button
            type="submit"
            disabled={!email.trim() || !password || cargando}
            className="btn-primary mt-2 w-full"
          >
            {cargando ? <Spinner size={16} /> : 'Ingresar'}
          </button>
        </form>

      </div>
    </div>
  )
}
