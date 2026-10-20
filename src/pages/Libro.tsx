import { useMemo } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Metric, { SectionTitle } from '../components/ui/Metric'
import { LoadingBlock } from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import { useAuth } from '../data/auth'
import { useAsync } from '../lib/useAsync'
import { request } from '../lib/api'
import { formatNum, formatFecha } from '../lib/format'

interface Reader {
  id: string
  email: string
  createdAt: string
  lastSeen: string
  reached: boolean
  finished: boolean
  answers: Record<string, string>
}
interface LibroData {
  totals: { readers: number; reached: number; finished: number; answered: number }
  readers: Reader[]
}

// Las preguntas del capítulo (mismo texto que ve el lector en la página).
const PREGUNTAS: { id: string; prompt: string }[] = [
  { id: 'q1', prompt: '¿Hay algo que llevás mucho tiempo queriendo hacer, pero todavía no has dado el primer paso?' },
  { id: 'q2', prompt: '¿Cuántas veces estás dispuesto a fallar antes de aceptar que algo no es para vos?' },
  { id: 'q3', prompt: '¿Alguna vez has dejado de lado algo que te importaba porque sentías que estabas dejando de lado tu propia vida?' },
  { id: 'q4', prompt: '¿Qué pasa si durante ocho meses le dedicás tiempo a algo que realmente te importa y, al final, no conseguiste lo que esperabas?' },
  { id: 'q5', prompt: '¿Comprarías algo simplemente porque a la persona que lo creó le parece increíble?' },
  { id: 'q6', prompt: 'Después de conocer a los cinco personajes, ¿con cuál sentís que te identificás más?' },
]

const limpio = (v: string) => (v.startsWith('otro:') ? `Otro: ${v.slice(5).trim()}` : v)

export default function Libro() {
  const { token } = useAuth()
  const r = useAsync(() => request<LibroData>('/admin/story', { token: token! }), [token])
  const d = r.data

  // Por pregunta: cada respuesta distinta con cuántos la eligieron.
  const porPregunta = useMemo(
    () =>
      PREGUNTAS.map((q) => {
        const cuenta = new Map<string, number>()
        for (const rd of d?.readers ?? []) {
          const a = rd.answers[q.id]
          if (a) cuenta.set(limpio(a), (cuenta.get(limpio(a)) ?? 0) + 1)
        }
        return { ...q, filas: [...cuenta.entries()].sort((a, b) => b[1] - a[1]) }
      }),
    [d],
  )

  return (
    <div>
      <PageHeader title="Libro" description="Quién leyó el capítulo y qué respondió." />
      {r.error && <p className="mb-4 text-sm font-medium text-danger-text">{r.error}</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Correos" value={d ? formatNum(d.totals.readers) : undefined} big />
        <Metric label="Llegaron al capítulo" value={d ? formatNum(d.totals.reached) : undefined} />
        <Metric label="Terminaron el capítulo" value={d ? formatNum(d.totals.finished) : undefined} />
        <Metric label="Respondieron" value={d ? formatNum(d.totals.answered) : undefined} />
      </div>

      <SectionTitle>Respuestas por pregunta</SectionTitle>
      {!d ? (
        <LoadingBlock />
      ) : (
        <div className="space-y-3">
          {porPregunta.map((q) => (
            <div key={q.id} className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-sm font-semibold text-ink">{q.prompt}</p>
              {q.filas.length === 0 ? (
                <p className="mt-2 text-sm text-ink-faint">Sin respuestas todavía.</p>
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {q.filas.map(([texto, n]) => (
                    <li key={texto} className="flex items-start justify-between gap-4 py-2 text-sm">
                      <span className="text-ink-soft">{texto}</span>
                      <span className="shrink-0 font-bold tnum text-ink">{n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      <SectionTitle>Lectores</SectionTitle>
      {d && d.readers.length === 0 ? (
        <EmptyState title="Nadie ha entrado todavía" />
      ) : (
        <div className="space-y-3">
          {d?.readers.map((rd) => (
            <div key={rd.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="break-all text-sm font-semibold text-ink">{rd.email}</p>
                {rd.finished ? (
                  <span className="badge badge-done">Terminó</span>
                ) : rd.reached ? (
                  <span className="badge badge-warning">Leyendo</span>
                ) : (
                  <span className="badge badge-neutral">Solo entró</span>
                )}
                <span className="text-xs text-ink-faint">{formatFecha(rd.createdAt)}</span>
              </div>
              {Object.keys(rd.answers).length > 0 && (
                <dl className="mt-3 space-y-2">
                  {PREGUNTAS.filter((q) => rd.answers[q.id]).map((q) => (
                    <div key={q.id}>
                      <dt className="text-xs text-ink-faint">{q.prompt}</dt>
                      <dd className="text-sm text-ink">{limpio(rd.answers[q.id])}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
