import { CLAVES } from '../utils/storage'

/**
 * Guarda el JWT y los datos públicos del usuario.
 * La contraseña no se almacena.
 */
export function guardarSesion({ accessToken, expiraEn, usuario }) {
  if (typeof localStorage === 'undefined') {
    return
  }

  localStorage.setItem(
    CLAVES.sesion,
    JSON.stringify({ accessToken, expiraEn, usuario }),
  )
}

export function leerSesionCompleta() {
  if (typeof localStorage === 'undefined') {
    return null
  }

  const texto = localStorage.getItem(CLAVES.sesion)
  if (!texto) {
    return null
  }

  try {
    const datos = JSON.parse(texto)
    if (!datos?.accessToken || !datos?.usuario) {
      return null
    }
    return datos
  } catch {
    return null
  }
}

export function limpiarSesion() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(CLAVES.sesion)
  }

  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem('vetEmail')
    sessionStorage.removeItem('vetRole')
  }
}

/** Devuelve el token solo si todavía no venció según el plazo informado por la API. */
export function leerTokenVigente() {
  const sesion = leerSesionCompleta()
  if (!sesion) {
    return null
  }

  if (Date.now() >= Number(sesion.expiraEn)) {
    limpiarSesion()
    return null
  }

  return sesion.accessToken
}
