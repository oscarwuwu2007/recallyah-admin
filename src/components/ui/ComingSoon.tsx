import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'

// Placeholder amable para las secciones que todavía no tienen datos. Nada de
// jerga ni listas de endpoints (eso vive en ROADMAP.md): una frase clara de
// qué vas a ver acá cuando esté listo.
export default function ComingSoon({ children }: { children: string }) {
  return (
    <div className="anim-pop mx-auto max-w-md py-20 text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2 text-ink-soft">
        <Clock size={24} />
      </div>
      <p className="text-xl font-bold tracking-tight text-ink">Pronto</p>
      <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-ink-soft">{children}</p>
      <p className="mt-7 text-sm text-ink-faint">
        Mientras tanto podés usar{' '}
        <Link to="/users" className="font-medium text-accent-text hover:underline">
          Usuarios
        </Link>{' '}
        y{' '}
        <Link to="/audit-log" className="font-medium text-accent-text hover:underline">
          Registro
        </Link>
        .
      </p>
    </div>
  )
}
