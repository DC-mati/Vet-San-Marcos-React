import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'
import {
  citaDesdeApi,
  estadoApiDesdeVisible,
  fechaHoraLocalAIso,
} from '../dto/citaDto'
import { crearMascota } from './mascotasService'
import { ESTADOS_CITA } from '../utils/estadosCita'
import { validarFechaCita } from '../utils/validaciones'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function fallo(error) {
  return { ok: false, error: error?.mensajeUsuario || mensajeDeError(error) }
}

/**
 * Revisa los datos del formulario antes de llamar a la API.
 * El servicio se identifica con el id que devuelve PostgreSQL.
 */
export function validarDatosNuevaCita(datos) {
  const errorFecha = validarFechaCita(datos.fecha)
  if (errorFecha) {
    return { ok: false, error: errorFecha }
  }

  const tieneFranja = Boolean((datos.fechaHoraIso || '').trim())
  if (!tieneFranja && !(datos.hora || '').trim()) {
    return { ok: false, error: 'Indica la hora de la cita.' }
  }

  const servicioId = (datos.codigoServicio || datos.servicioId || '').trim()
  if (!UUID.test(servicioId)) {
    return { ok: false, error: 'Selecciona un servicio válido.' }
  }

  const mascotaId = (datos.mascotaId || '').trim()
  if (!mascotaId && !datos.registrarMascotaEnFlujo) {
    return {
      ok: false,
      error: 'Asocia la cita a una mascota registrada y activa.',
    }
  }

  if (mascotaId && !UUID.test(mascotaId)) {
    return { ok: false, error: 'La mascota seleccionada no es válida.' }
  }

  if (datos.registrarMascotaEnFlujo && !(datos.nombreMascota || '').trim()) {
    return { ok: false, error: 'Indica el nombre de la mascota a registrar.' }
  }

  const fechaHora = tieneFranja
    ? datos.fechaHoraIso.trim()
    : fechaHoraLocalAIso(datos.fecha, datos.hora)
  if (!fechaHora || new Date(fechaHora).getTime() <= Date.now()) {
    return { ok: false, error: 'La fecha y hora de la cita deben ser futuras.' }
  }

  return { ok: true, servicioId, mascotaId, fechaHora }
}

export async function listarCitas() {
  try {
    const { data } = await clienteAxios.get('/citas')
    const filas = Array.isArray(data) ? data : []
    return { ok: true, citas: filas.map(citaDesdeApi) }
  } catch (error) {
    return { ...fallo(error), citas: [] }
  }
}

export async function crearCita(datos) {
  const validacion = validarDatosNuevaCita(datos)
  if (!validacion.ok) {
    return validacion
  }

  let mascotaId = validacion.mascotaId

  if (!mascotaId && datos.registrarMascotaEnFlujo) {
    const registro = await crearMascota({
      nombre: datos.nombreMascota,
      especie: datos.especie,
      raza: datos.raza,
    })

    if (!registro.ok) {
      return registro
    }

    mascotaId = registro.mascota.id
  }

  const notas = [
    (datos.observaciones || datos.motivo || '').trim(),
    datos.fueraHorario ? 'El dueño indicó que la solicitud es fuera de horario.' : '',
  ].filter(Boolean)

  try {
    const { data } = await clienteAxios.post('/citas', {
      mascotaId,
      servicioId: validacion.servicioId,
      fechaHora: validacion.fechaHora,
      motivo: notas.join(' ') || undefined,
    })

    return { ok: true, cita: citaDesdeApi(data) }
  } catch (error) {
    return fallo(error)
  }
}

export async function cambiarEstadoCita(id, estadoVisible, extras = {}) {
  if (estadoVisible === ESTADOS_CITA.propuesta) {
    return {
      ok: false,
      error: 'La API no guarda propuestas de horario. Confirma la cita con un veterinario o cancélala.',
    }
  }

  const estado = estadoApiDesdeVisible(estadoVisible)
  if (!estado || estado === 'pendiente') {
    return { ok: false, error: 'Ese cambio de estado no está permitido.' }
  }

  const cuerpo = { estado }
  if (extras.veterinarioId) {
    cuerpo.veterinarioId = extras.veterinarioId
  }

  try {
    const { data } = await clienteAxios.patch(`/citas/${id}/estado`, cuerpo)
    return { ok: true, cita: citaDesdeApi(data.cita || data) }
  } catch (error) {
    return fallo(error)
  }
}

/**
 * No hay DELETE de citas. Cancelar es la operación real y conserva el historial.
 */
export async function cancelarCita(id) {
  return cambiarEstadoCita(id, ESTADOS_CITA.cancelada)
}

export async function reagendarCita(id, { fechaHora, veterinarioId }) {
  if (!id || !fechaHora) {
    return { ok: false, error: 'Indica la nueva fecha y hora.' }
  }
  try {
    const cuerpo = { fechaHora }
    if (veterinarioId) {
      cuerpo.veterinarioId = veterinarioId
    }
    const { data } = await clienteAxios.patch(`/citas/${id}/horario`, cuerpo)
    return { ok: true, cita: citaDesdeApi(data.cita || data) }
  } catch (error) {
    return fallo(error)
  }
}
