/**
 * Traduce la respuesta de la API a un mensaje que se puede mostrar en pantalla.
 * Usa el texto del backend cuando viene en { error } y, si no, un mensaje por código.
 */
function textoDesdeCuerpo(data) {
  if (typeof data?.error === 'string' && data.error.trim()) {
    return data.error.trim()
  }
  if (typeof data?.mensaje === 'string' && data.mensaje.trim()) {
    return data.mensaje.trim()
  }
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message.trim()
  }
  return ''
}

export function mensajeDeError(error) {
  const estado = error?.response?.status
  const textoApi = textoDesdeCuerpo(error?.response?.data)
  const url = error?.config?.url || ''
  const esLoginORegistro =
    url.includes('/auth/login') || url.includes('/auth/registro')

  // Sin respuesta o status 0: CORS, red o proxy, no un código HTTP útil.
  if (!error?.response || !estado) {
    return 'No se pudo conectar con la API. Comprueba que el backend local esté en ejecución.'
  }

  if (textoApi) {
    return textoApi
  }

  if (estado === 401 && esLoginORegistro) {
    return 'Correo o contraseña incorrectos.'
  }

  const mensajes = {
    400: 'Los datos enviados no son válidos.',
    401: 'Debes iniciar sesión o tu sesión venció.',
    403: 'No tienes permiso para esta acción.',
    404: 'No se encontró la información solicitada.',
    405: 'El método de esta solicitud no está permitido.',
    409: 'La operación entra en conflicto con los datos actuales.',
    422: 'Los datos enviados no son válidos.',
    500: 'El servidor no pudo completar la operación.',
    502: 'El proxy no pudo completar la solicitud hacia la API.',
    503: 'La API no está disponible en este momento.',
  }

  return mensajes[estado] || 'Ocurrió un error inesperado al hablar con la API.'
}
