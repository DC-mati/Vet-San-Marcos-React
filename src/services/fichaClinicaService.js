import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'

function fallo(error) {
  return { ok: false, error: mensajeDeError(error) }
}

export async function obtenerFichaClinica(mascotaId) {
  try {
    const { data } = await clienteAxios.get(`/mascotas/${mascotaId}/ficha-clinica`)
    return { ok: true, ficha: data }
  } catch (error) {
    return { ...fallo(error), ficha: null }
  }
}

export async function actualizarResumenClinico(mascotaId, datos) {
  try {
    const { data } = await clienteAxios.patch(`/mascotas/${mascotaId}/ficha-clinica`, datos)
    return { ok: true, resumen: data }
  } catch (error) {
    return fallo(error)
  }
}

export async function listarAtencionesMascota(mascotaId) {
  try {
    const { data } = await clienteAxios.get(`/mascotas/${mascotaId}/atenciones`)
    return { ok: true, atenciones: Array.isArray(data) ? data : [] }
  } catch (error) {
    return { ...fallo(error), atenciones: [] }
  }
}

export async function registrarAtencion(mascotaId, cuerpo) {
  try {
    const { data } = await clienteAxios.post(`/mascotas/${mascotaId}/atenciones`, cuerpo)
    return { ok: true, atencion: data }
  } catch (error) {
    return fallo(error)
  }
}

export async function corregirAtencion(id, cuerpo) {
  try {
    const { data } = await clienteAxios.patch(`/atenciones/${id}`, cuerpo)
    return { ok: true, atencion: data }
  } catch (error) {
    return fallo(error)
  }
}