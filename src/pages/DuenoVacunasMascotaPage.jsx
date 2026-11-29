import { useParams, Link } from 'react-router-dom'
import Button from 'react-bootstrap/Button'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import SeccionVacunasClinica from '../components/organisms/SeccionVacunasClinica'
import { enlacesPanelDueno } from '../constants/enlacesDueno'
import { useTituloPagina } from '../hooks/useTitulodePagina'

export default function DuenoVacunasMascotaPage() {
  const { mascotaId } = useParams()
  useTituloPagina('Vacunas de mi mascota')

  return (
    <PlantillaAdmin enlaces={enlacesPanelDueno}>
      <header className="mb-3">
        <h1 className="h4 mb-1">Historial de vacunas</h1>
        <p className="text-secondary small mb-0">
          Información registrada por profesionales de la clínica.
        </p>
      </header>
      <SeccionVacunasClinica mascotaId={mascotaId} puedeRegistrar={false} />
      <Button as={Link} to="/dueno/mis-mascotas" variant="primary" className="mt-3">
        Volver a mis mascotas
      </Button>
    </PlantillaAdmin>
  )
}