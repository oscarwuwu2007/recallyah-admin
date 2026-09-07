import PageHeader from '../components/ui/PageHeader'
import ComingSoon from '../components/ui/ComingSoon'

export default function FeatureFlags() {
  return (
    <div>
      <PageHeader title="Feature Flags" />
      <ComingSoon>
        Prender y apagar funciones de la app desde acá — el asistente de IA, la
        tienda de monedas, el onboarding nuevo. Hoy eso se cambia en el servidor.
      </ComingSoon>
    </div>
  )
}
