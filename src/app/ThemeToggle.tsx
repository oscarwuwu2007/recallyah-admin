import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const KEY = 'recallyah-admin-theme'

const current = () => (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark')

/** Interruptor de modo claro / oscuro. Se recuerda en este navegador. */
export default function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(current)

  function toggle() {
    const next = theme === 'light' ? 'dark' : 'light'
    if (next === 'light') document.documentElement.setAttribute('data-theme', 'light')
    else document.documentElement.removeAttribute('data-theme')
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* sin almacenamiento: dura hasta recargar */
    }
    setTheme(next)
  }

  const label = theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
  return (
    <button
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`flex shrink-0 items-center justify-center gap-2 rounded-xl text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink ${withLabel ? 'h-11 px-4 text-[15px] font-semibold' : 'h-10 w-10'}`}
    >
      {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
      {withLabel && (theme === 'light' ? 'Modo oscuro' : 'Modo claro')}
    </button>
  )
}
