import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'

function fallo(error) {
  return { ok: false, error: mensajeDeError(error) }
}

export async function listarAsignacionesTecnicoCita(citaId) {
  try {
    const { data } = await clienteAxios.get(`/citas/${citaId}/asignaciones-tecnico`)
    const filas = Array.isArray(data?.asignaciones) ? data.asignaciones : []
    return { ok: true, asignaciones: filas }
  } catch (error) {
    return { ...fallo(error), asignaciones: [] }
  }
}

export async function asignarTecnicoACita(citaId, tecnicoId) {
  try {
    const { data } = await clienteAxios.post(
      `/citas/${citaId}/asignacion-tecnico`,
      { tecnicoId },
    )
    return {
      ok: true,
      duplicado: Boolean(data?.duplicado),
      citaId: data?.citaId,
      tecnicoId: data?.tecnicoId,
    }
  } catch (error) {
    return fallo(error)
  }
}