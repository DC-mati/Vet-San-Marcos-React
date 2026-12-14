import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'

export const CATEGORIAS_TAREA = [
  { id: 'preparacion_paciente', etiqueta: 'Preparación del paciente' },
  { id: 'materiales', etiqueta: 'Preparación de materiales' },
  { id: 'asistencia_procedimiento', etiqueta: 'Asistencia a procedimiento' },
  { id: 'apoyo_vacunacion', etiqueta: 'Apoyo en vacunación' },
  { id: 'limpieza', etiqueta: 'Limpieza / preparación de áreas' },
  { id: 'control_insumos', etiqueta: 'Control de insumos' },
]

export const ETIQUETA_ESTADO_TAREA = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  completada: 'Completada',
}

function fallo(error) {
  return { ok: false, error: mensajeDeError(error) }
}

export async function listarTareasTecnico() {
  try {
    const { data } = await clienteAxios.get('/tecnico/tareas')
    return { ok: true, tareas: Array.isArray(data) ? data : [] }
  } catch (error) {
    return { ...fallo(error), tareas: [] }
  }
}

export async function actualizarEstadoTarea(id, estado, notas) {
  try {
    const { data } = await clienteAxios.patch(`/tecnico/tareas/${id}`, {
      estado,
      notas,
    })
    return { ok: true, tarea: data }
  } catch (error) {
    return fallo(error)
  }
}