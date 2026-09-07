import PageHeader from '../components/ui/PageHeader'
import Card, { DataRow } from '../components/ui/Card'
import { useAuth } from '../data/auth'

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '(relativo /api)'

export default function Settings() {
  const { user, logout } = useAuth()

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
        <div className="mt-4 border-t border-line pt-4">
          <button onClick={logout} className="btn-danger">
            Cerrar sesión
          </button>
          <p className="mt-2 text-xs text-ink-faint">
            El token vive solo en memoria: recargar la página también cierra la sesión.
          </p>
        </div>
      </Card>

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
