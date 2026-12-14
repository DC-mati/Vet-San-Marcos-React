import { useSearchParams, useParams, Link } from 'react-router-dom'
import Button from 'react-bootstrap/Button'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import SeccionVacunasClinica from '../components/organisms/SeccionVacunasClinica'
import { enlacesTecnico } from '../constants/navegacionPaneles'
import { useTituloPagina } from '../hooks/useTitulodePagina'

export default function TecnicoVacunacionMascotaPage() {
  const { mascotaId } = useParams()
  const [params] = useSearchParams()
  const citaId = params.get('citaId')
  const veterinarioId = params.get('vetId')
  useTituloPagina('Registrar vacuna')

  return (
    <PlantillaAdmin enlaces={enlacesTecnico} titulo="Vacunación">
      <SeccionVacunasClinica
        mascotaId={mascotaId}
        citaId={citaId}
        veterinarioId={veterinarioId}
        puedeRegistrar
        exigeProfesional
      />
      <Button as={Link} to="/tecnico" variant="secondary" className="mt-3">
        Volver al panel técnico
      </Button>
    </PlantillaAdmin>
  )
}