import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'

export async function obtenerFranjasDisponibles({ fecha, servicioId, veterinarioId }) {
  if (!fecha || !servicioId) {
    return { ok: false, franjas: [], error: 'Selecciona fecha y servicio' }
  }

  try {
    const params = { fecha, servicioId }
    if (veterinarioId) {
      params.veterinarioId = veterinarioId
    }
    const { data } = await clienteAxios.get('/citas/disponibilidad', { params })
    return {
      ok: true,
      franjas: data.franjas || [],
      mensaje: data.mensaje || '',
      duracionMin: data.duracionMin,
    }
  } catch (error) {
    const estado = error?.response?.status
    if (estado === 503) {
      return {
        ok: false,
        franjas: [],
        sinConfig: true,
        error: 'La clínica aún no configuró horarios de atención. Contacta a recepción.',
      }
    }
    return { ok: false, franjas: [], error: mensajeDeError(error) }
  }
}