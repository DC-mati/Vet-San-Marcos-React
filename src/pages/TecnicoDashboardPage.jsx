import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import TecnicoContenido from '../components/organisms/TecnicoContenido'
import { enlacesTecnico } from '../constants/navegacionPaneles'
import { useTituloPagina } from '../hooks/useTitulodePagina'

export default function TecnicoDashboardPage() {
  useTituloPagina('Panel técnico veterinario')

  return (
    <PlantillaAdmin
      titulo="Panel técnico"
      descripcion="Citas y tareas autorizadas. Sin acceso a diagnósticos ni gestión de usuarios."
      enlaces={enlacesTecnico}
    >
      <TecnicoContenido />
    </PlantillaAdmin>
  )
}