import { Link, Navigate, useParams } from 'react-router-dom'
import { Dumbbell, LayoutDashboard, Smartphone } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { GROUP_LABEL, navFor } from './nav'
import type { NavItem } from './nav'
import { useAuth } from '../data/auth'

type Group = NavItem['group']

const LINE: Record<string, string> = {
  '/resumen': 'Plata y gimnasios',
  '/metricas': 'Uso de la app con fechas',
  '/users': 'Buscar y administrar cuentas',
  '/libro': 'Respuestas de quienes leen',
  '/audit-log': 'Quién cambió qué',
  '/settings': 'Cuentas, modo claro y oscuro',
  '/gyms/resumen': 'Cuánto se cobra y a quién',
  '/gyms/negocios': 'Cada gimnasio y su ficha',
  '/gyms/duenos': 'Negocios por dueño',
  '/gyms/equipo': 'Personal de los gimnasios',
  '/gyms/planes': 'Precios que se cobran',
  '/gyms/cobros': 'Lo cobrado e historial',
  '/seguimiento': 'A quién estamos contactando',
}

/** Inicio en celular y tableta: solo dos botones grandes, uno por bloque. */
export default function Launcher() {
  const { isOwner } = useAuth()
  const hasBoard = navFor(isOwner).some((i) => i.group === 'board')
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-ink">Inicio</h1>
        <p className="text-sm text-ink-soft">¿A dónde quieres ir?</p>
      </div>
      <div className="space-y-4">
        <Big to="/menu/app" icon={Smartphone} label="Recallyah" line="La app: resumen, métricas y usuarios" />
        {hasBoard && <Big to="/menu/board" icon={Dumbbell} label="Recallyah Board" line="Gimnasios, planes, cobros y seguimiento" />}
      </div>
    </div>
  )
}

/** Segundo nivel: los botones de un bloque (Recallyah o Recallyah Board). */
export function GroupMenu() {
  const { group } = useParams()
  const { isOwner } = useAuth()
  const g: Group = group === 'board' ? 'board' : 'app'
  const items = navFor(isOwner).filter((i) => i.group === g && i.to !== '/overview')
  if (items.length === 0) return <Navigate to="/overview" replace />

  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-ink">{GROUP_LABEL[g]}</h1>
      <div className="grid grid-cols-2 gap-3">
        {g === 'app' && <Big to="/resumen" icon={LayoutDashboard} label="Resumen" line={LINE['/resumen']} small />}
        {items.map((i) => (
          <Big key={i.to} to={i.to} icon={i.icon} label={i.label} line={LINE[i.to]} small />
        ))}
      </div>
    </div>
  )
}

function Big({ to, icon: Icon, label, line, small }: { to: string; icon: LucideIcon; label: string; line?: string; small?: boolean }) {
  return (
    <Link
      to={to}
      className={`flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-soft transition active:scale-[0.98] ${small ? 'min-h-[132px]' : 'min-h-[170px]'}`}
    >
      <Icon size={small ? 28 : 36} className="text-accent" strokeWidth={1.9} />
      <div>
        <p className={`${small ? 'text-[17px]' : 'text-[22px]'} font-bold leading-tight text-ink`}>{label}</p>
        {line && <p className="mt-1 text-xs leading-snug text-ink-soft">{line}</p>}
      </div>
    </Link>
  )
}
