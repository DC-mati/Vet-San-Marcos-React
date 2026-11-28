import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'
import { mascotaDesdeApi } from '../dto/mascotaDto'

function fallo(error) {
  return { ok: false, error: error?.mensajeUsuario || mensajeDeError(error) }
}

/** El servidor ya filtra: el dueño ve las suyas y el personal ve las activas. */
export async function listarMascotas() {
  try {
    const { data } = await clienteAxios.get('/mascotas')
    const filas = Array.isArray(data) ? data : []
    return { ok: true, mascotas: filas.map(mascotaDesdeApi) }
  } catch (error) {
    return { ...fallo(error), mascotas: [] }
  }
}

export async function crearMascota(datos) {
  const nombre = (datos.nombre || '').trim()
  const especie = (datos.especie || '').trim()
  const raza = (datos.raza || '').trim()

  if (!nombre || !especie) {
    return { ok: false, error: 'Indica nombre y especie de la mascota.' }
  }

  const cuerpo = { nombre, especie }
  if (raza) {
    cuerpo.raza = raza
  }

  // Solo el personal indica el cliente. El dueño queda asociado por su token.
  if (datos.clienteId) {
    cuerpo.clienteId = datos.clienteId
  }

  try {
    const { data } = await clienteAxios.post('/mascotas', cuerpo)
    return { ok: true, mascota: mascotaDesdeApi(data) }
  } catch (error) {
    return fallo(error)
  }
}

export async function actualizarMascota(id, datos) {
  const cuerpo = {}

  if (datos.nombre !== undefined) {
    cuerpo.nombre = (datos.nombre || '').trim()
  }
  if (datos.especie !== undefined) {
    cuerpo.especie = (datos.especie || '').trim()
  }
  if (datos.raza !== undefined) {
    cuerpo.raza = (datos.raza || '').trim() || null
  }
  if (datos.sexo) {
    cuerpo.sexo = datos.sexo
  }
  if (datos.peso !== undefined && datos.peso !== '') {
    cuerpo.pesoKg = Number(datos.peso)
  }

  try {
    const { data } = await clienteAxios.patch(`/mascotas/${id}`, cuerpo)
    return { ok: true, mascota: mascotaDesdeApi(data) }
  } catch (error) {
    return fallo(error)
  }
}

/** La mascota queda inactiva. Las citas anteriores se conservan en la base. */
export async function desactivarMascota(id) {
  try {
    await clienteAxios.patch(`/mascotas/${id}`, { activo: false })
    return { ok: true }
  } catch (error) {
    return fallo(error)
  }
}
