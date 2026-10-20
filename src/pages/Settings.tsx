import PageHeader from '../components/ui/PageHeader'
import Card, { DataRow } from '../components/ui/Card'
import { useState } from 'react'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { request } from '../lib/api'
import ThemeToggle from '../app/ThemeToggle'
import { LoadingBlock } from '../components/ui/Spinner'

interface Cuenta {
  region: string
  label: string
  email: string
  exists: boolean
}

const generar = () => {
  const abc = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const b = crypto.getRandomValues(new Uint32Array(12))
  return Array.from(b, (n) => abc[n % abc.length]).join('')
}

// Cuentas de los encargados de Costa Rica y México: el dueño les pone contraseña.
function Encargados({ token }: { token: string }) {
  const q = useAsync(() => request<Cuenta[]>('/admin/accounts', { token }), [token])
  const [pass, setPass] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState<Record<string, string>>({})

  async function guardar(email: string) {
    const password = pass[email] ?? ''
    try {
      await request('/admin/accounts/password', { method: 'POST', token, body: { email, password } })
      setMsg((m) => ({ ...m, [email]: `Listo. Contraseña: ${password}` }))
    } catch (e) {
      setMsg((m) => ({ ...m, [email]: e instanceof Error ? e.message : 'No se pudo guardar' }))
    }
  }

  return (
    <Card title="Cuentas de los encargados">
      {q.error && <p className="text-sm font-medium text-danger-text">{q.error}</p>}
      {q.loading && !q.data ? (
        <LoadingBlock />
      ) : (
        <ul className="divide-y divide-line">
          {q.data?.map((c) => (
            <li key={c.email} className="space-y-2 py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-neutral">{c.label}</span>
                <span className="text-sm font-semibold text-ink">{c.email}</span>
                {!c.exists && <span className="badge badge-warning">Cuenta sin crear</span>}
              </div>
              {c.exists && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    className="input !w-56"
                    placeholder="Nueva contraseña (mín. 8)"
                    value={pass[c.email] ?? ''}
                    onChange={(e) => setPass((p) => ({ ...p, [c.email]: e.target.value }))}
                  />
                  <button className="btn-secondary btn-sm" onClick={() => setPass((p) => ({ ...p, [c.email]: generar() }))}>
                    Generar
                  </button>
                  <button
                    className="btn-primary btn-sm"
                    disabled={(pass[c.email] ?? '').length < 8}
                    onClick={() => guardar(c.email)}
                  >
                    Guardar contraseña
                  </button>
                </div>
              )}
              {msg[c.email] && <p className="select-all text-sm text-ink-soft">{msg[c.email]}</p>}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-ink-faint">
        Al guardar, se cierra la sesión que esa cuenta tenga abierta. Los correos se definen en el .env del backend.
      </p>
    </Card>
  )
}

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '(relativo /api)'

export default function Settings() {
  const { user, logout, token, isOwner } = useAuth()

  return (
    <div>
      <PageHeader title="Settings" description="Sesión y configuración del panel." />

      <Card title="Sesión">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <DataRow label="Cuenta">{user?.email ?? '—'}</DataRow>
          <DataRow label="Email verificado">{user?.emailVerified ? 'Sí' : 'No'}</DataRow>
          <DataRow label="Consentimiento IA">{user?.aiConsent ? 'Sí' : 'No'}</DataRow>
          <DataRow label="Backend">
            <span className="font-mono text-xs">{API_URL}</span>
          </DataRow>
        </dl>
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <ThemeToggle withLabel />
          <button onClick={logout} className="btn-danger">
            Cerrar sesión
          </button>
          <p className="w-full text-xs text-ink-faint">
            La sesión se recuerda al recargar y se cierra tras 30 minutos sin usar el panel.
          </p>
        </div>
      </Card>

      {isOwner && token && (
        <div className="mt-6">
          <Encargados token={token} />
        </div>
      )}

      <div className="mt-6">
        <Card title="Roles de admin">
          <p className="text-sm text-ink-soft">
            Los permisos se asignan por email en el <span className="font-mono text-xs">.env</span>{' '}
            del backend (<span className="font-mono text-xs">ADMIN_READ_EMAILS</span> /{' '}
            <span className="font-mono text-xs">ADMIN_BILLING_EMAILS</span>), no en base de datos.
            <br />
            <span className="font-mono text-xs">admin:billing</span> implica{' '}
            <span className="font-mono text-xs">admin:read</span>. El rol se verifica al consultar un
            usuario, no al iniciar sesión.
          </p>
        </Card>
      </div>
    </div>
  )
}
