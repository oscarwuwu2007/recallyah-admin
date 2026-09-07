import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useAuth } from '../data/auth'
import NavList from './NavList'

// Menú de navegación en móvil: pantalla COMPLETA vía portal a <body>.
// Sin translate ni anchos parciales — así siempre aparece bien, sin depender
// de contextos de apilamiento ni de overflow de ancestros.
export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth()

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="anim-in fixed inset-0 z-[90] flex flex-col bg-bg lg:hidden">
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-2.5">
          <img src="/logo.png" alt="" className="h-8 w-8" />
          <span className="text-[15px] font-bold tracking-tight text-ink">Recallyah Admin</span>
        </div>
        <button
          onClick={onClose}
          aria-label="Cerrar menú"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft hover:bg-surface-2"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <NavList large onNavigate={onClose} />
      </div>

      <div className="border-t border-line bg-surface p-4">
        <p className="truncate text-xs text-ink-soft">{user?.email}</p>
        <button
          onClick={() => {
            onClose()
            logout()
          }}
          className="mt-2 text-sm font-medium text-danger-text"
        >
          Cerrar sesión
        </button>
      </div>
    </div>,
    document.body,
  )
}
