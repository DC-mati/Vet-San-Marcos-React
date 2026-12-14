
import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'
import { validarEmail } from '../utils/validaciones'

const ASUNTOS = {
  Cita: 'Consulta por cita',
  Servicio: 'Consulta por servicio',
  Mascota: 'Consulta por mascota',
  Otro: 'Otra consulta',
}

/**
 * Envía un mensaje de contacto al backend.
 * El teléfono se conserva dentro del texto del mensaje.
 */
export async function enviarMensajeContacto(datos) {
  const nombre = (datos.nombre || '').trim()
  const correo = (datos.correo || '').trim().toLowerCase()
  const telefono = (datos.telefono || '').trim()
  const motivo = datos.motivo || ''
  const texto = (datos.mensaje || '').trim()

  if (!nombre || !correo || !motivo || !texto) {
    return {
      ok: false,
      error: 'Completa todos los campos obligatorios.',
    }
  }

  if (nombre.length > 100) {
    return { ok: false, error: 'El nombre no puede superar los 100 caracteres.' }
  }

  if (correo.length > 254 || !validarEmail(correo)) {
    return { ok: false, error: 'Escribe un correo electrónico válido.' }
  }

  if (telefono.length > 40) {
    return { ok: false, error: 'El teléfono no puede superar los 40 caracteres.' }
  }

  const asunto = ASUNTOS[motivo]

  if (!asunto) {
    return { ok: false, error: 'Selecciona un motivo válido.' }
  }

  const mensaje = telefono
    ? `Teléfono de contacto: ${telefono} | ${texto.trim()}`
    : texto.trim()

  if (mensaje.length > 5000) {
    return {
      ok: false,
      error: 'El mensaje no puede superar los 5000 caracteres.',
    }
  }

  try {
    const { data } = await clienteAxios.post('/contacto', {
      nombre,
      correo,
      asunto,
      mensaje,
    })

    return {
      ok: true,
      contacto: data.contacto,
    }
  } catch (error) {
    return {
      ok: false,
      error: error?.mensajeUsuario || mensajeDeError(error),
    }
  }
}

const ESTADOS_CONTACTO = ['nuevo', 'leido', 'respondido', 'archivado']

/** Listado paginado de mensajes (solo administrador autenticado). */
export async function listarMensajesContacto(opciones = {}) {
  const pagina = Number(opciones.pagina) || 1
  const limite = Number(opciones.limite) || 20
  const estado = opciones.estado

  if (estado && !ESTADOS_CONTACTO.includes(estado)) {
    return { ok: false, error: 'Estado de filtro no válido.' }
  }

  try {
    const params = { pagina, limite }
    if (estado) {
      params.estado = estado
    }

    const { data } = await clienteAxios.get('/contacto', { params })

    return {
      ok: true,
      mensajes: Array.isArray(data.mensajes) ? data.mensajes : [],
      paginacion: data.paginacion || null,
    }
  } catch (error) {
    return {
      ok: false,
      error: error?.mensajeUsuario || mensajeDeError(error),
      mensajes: [],
    }
  }
}

/** Actualiza el estado de un mensaje (solo administrador). */
export async function cambiarEstadoMensajeContacto(id, estado) {
  if (!(id || '').trim()) {
    return { ok: false, error: 'Identificador no válido.' }
  }

  if (!ESTADOS_CONTACTO.includes(estado)) {
    return { ok: false, error: 'Estado no válido.' }
  }

  try {
    const { data } = await clienteAxios.patch(`/contacto/${id}/estado`, { estado })
    return { ok: true, contacto: data.contacto }
  } catch (error) {
    return {
      ok: false,
      error: error?.mensajeUsuario || mensajeDeError(error),
    }
  }
}