import { useEffect, useState } from 'react'
import Launcher from '../app/Launcher'
import Overview from './Overview'

const query = '(min-width: 1024px)'

// Escritorio: el resumen. Celular y tableta: botones grandes a cada sección.
export default function Home() {
  const [desktop, setDesktop] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setDesktop(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return desktop ? <Overview /> : <Launcher />
}
