import { useLocation, useParams } from 'react-router-dom'

import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import FichaClinicaVeterinarioContenido from '../components/organisms/FichaClinicaVeterinarioContenido'
import { enlacesVeterinario } from '../constants/navegacionPaneles'
import { useTituloPagina } from '../hooks/useTitulodePagina'

export default function VeterinarioFichaPacientePage() {
  const { mascotaId } = useParams()
  const { state } = useLocation()
  const citaId = state?.citaId

  useTituloPagina('Ficha clínica')

  return (
    <PlantillaAdmin
      titulo="Ficha clínica"
      descripcion="Historial y atenciones persistentes en PostgreSQL. Vacunación detallada en Fase C2."
      enlaces={enlacesVeterinario}
    >
      <FichaClinicaVeterinarioContenido mascotaId={mascotaId} citaId={citaId} />
    </PlantillaAdmin>
  )
}