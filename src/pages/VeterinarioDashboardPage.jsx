import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import VeterinarioContenido from '../components/organisms/VeterinarioContenido'
import { enlacesVeterinario } from '../constants/navegacionPaneles'
import { useTituloPagina } from '../hooks/useTitulodePagina'

export default function VeterinarioDashboardPage() {
  useTituloPagina('Panel veterinario')

  return (
    <PlantillaAdmin
      titulo="Panel veterinario"
      descripcion="Citas asignadas a tu usuario (veterinario_id). Zona horaria America/Santiago."
      enlaces={enlacesVeterinario}
    >
      <VeterinarioContenido />
    </PlantillaAdmin>
  )
}