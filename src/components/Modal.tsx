import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** Ancho: md (formularios) o lg (fichas con mucha información). */
  size?: 'md' | 'lg'
}

// Diálogo. Portal a <body> (se escapa de cualquier transform/overflow de un
// ancestro). En móvil es una hoja desde abajo; en escritorio, centrado.
export default function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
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
    <div
      className="anim-in fixed inset-0 z-[100] flex items-end justify-center bg-[rgba(24,24,23,0.45)] sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`anim-pop flex max-h-[88vh] w-full ${size === 'lg' ? 'max-w-3xl' : 'max-w-md'} flex-col overflow-hidden rounded-t-2xl bg-surface shadow-pop sm:max-h-[85vh] sm:rounded-2xl`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="-mr-1 flex h-8 w-8 items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-4 sm:pb-5">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
