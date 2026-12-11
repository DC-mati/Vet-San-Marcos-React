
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
