/**
 * Traduce la respuesta de la API a un mensaje que se puede mostrar en pantalla.
 * Usa el texto del backend cuando viene en { error } y, si no, un mensaje por código.
 */
export function mensajeDeError(error) {
  const estado = error?.response?.status
  const textoApi = error?.response?.data?.error

  if (!error?.response) {
    return 'No se pudo conectar con la API. Revisa que el túnel hacia el servidor esté activo.'
  }

  if (typeof textoApi === 'string' && textoApi.trim()) {
    return textoApi
  }

  const mensajes = {
    400: 'Los datos enviados no son válidos.',
    401: 'Debes iniciar sesión o tu sesión venció.',
    403: 'No tienes permiso para esta acción.',
    404: 'No se encontró la información solicitada.',
    409: 'La operación entra en conflicto con los datos actuales.',
    500: 'El servidor no pudo completar la operación.',
  }

  return mensajes[estado] || 'Ocurrió un error inesperado al hablar con la API.'
}
