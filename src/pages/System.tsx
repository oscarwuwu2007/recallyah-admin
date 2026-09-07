import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import ComingSoon from '../components/ui/ComingSoon'

export default function System() {
  return (
    <div>
      <PageHeader title="Sistema" />

      <Link
        to="/audit-log"
        className="mb-8 flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3.5 transition-colors hover:bg-surface-2"
      >
        <span className="text-sm">
          <span className="font-semibold text-ink">Registro de cambios</span>
          <span className="text-ink-soft"> — quién hizo qué en el panel</span>
        </span>
        <ArrowRight size={16} className="text-ink-faint" />
      </Link>

      <ComingSoon>
        El estado de la plataforma: si la API, la base de datos y los servicios
        externos responden bien, y los errores recientes.
      </ComingSoon>
    </div>
  )
}
