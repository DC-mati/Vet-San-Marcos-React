import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'
import {
  guardarSesion,
  leerSesionCompleta,
  leerTokenVigente,
  limpiarSesion,
} from '../api/sesion'
import { usuarioDesdeApi } from '../dto/usuarioDto'
import { validarEmail } from '../utils/validaciones'

function fallo(error, textoPorDefecto) {
  return { ok: false, error: error?.mensajeUsuario || mensajeDeError(error) || textoPorDefecto }
}

/** Inicia sesión contra la API y guarda el JWT hasta que expire. */
export async function iniciarSesion(correo, clave) {
  const email = (correo || '').trim().toLowerCase()
  const password = clave || ''

  if (!email || !password) {
    return { ok: false, error: 'Completa correo y contraseña.' }
  }

  if (!validarEmail(email)) {
    return { ok: false, error: 'Escribe un correo válido.' }
  }

  if (password.length < 8) {
    return { ok: false, error: 'La contraseña debe tener al menos 8 caracteres.' }
  }

  try {
    const { data } = await clienteAxios.post('/auth/login', {
      correo: email,
      contrasena: password,
    })

    const usuario = usuarioDesdeApi(data.usuario)
    const expiraEn = Date.now() + Number(data.expiresIn || 3600) * 1000

    guardarSesion({
      accessToken: data.accessToken,
      expiraEn,
      usuario,
    })

    return { ok: true, usuario }
  } catch (error) {
    return fallo(error, 'No se pudo iniciar sesión.')
  }
}

/** Registro de dueño. La API crea el cliente y la cuenta con rol cliente. */
export async function registrarUsuario(datos) {
  const nombre = (datos.nombre || '').trim()
  const correo = (datos.correo || '').trim().toLowerCase()
  const clave = datos.clave || datos.contrasena || ''

  if (!nombre || !correo || !clave) {
    return { ok: false, error: 'Completa todos los campos.' }
  }

  if (!validarEmail(correo)) {
    return { ok: false, error: 'Escribe un correo válido.' }
  }

  if (clave.length < 8) {
    return { ok: false, error: 'La contraseña debe tener al menos 8 caracteres.' }
  }

  try {
    const { data } = await clienteAxios.post('/auth/registro', {
      nombre,
      correo,
      contrasena: clave,
    })

    return {
      ok: true,
      usuario: usuarioDesdeApi(data.usuario),
    }
  } catch (error) {
    return fallo(error, 'No se pudo registrar el usuario.')
  }
}

export function cerrarSesion() {
  limpiarSesion()
}

/** Lee la sesión local si el token sigue vigente. No llama a la red. */
export function leerSesion() {
  if (!leerTokenVigente()) {
    return null
  }

  return usuarioDesdeApi(leerSesionCompleta()?.usuario)
}

/** Confirma con el servidor que la cuenta sigue activa y con el mismo rol. */
export async function recuperarSesion() {
  const local = leerSesion()
  if (!local) {
    return null
  }

  try {
    const { data } = await clienteAxios.get('/auth/me')
    const usuario = usuarioDesdeApi(data.usuario)
    const guardada = leerSesionCompleta()

    guardarSesion({
      accessToken: guardada.accessToken,
      expiraEn: guardada.expiraEn,
      usuario,
    })

    return usuario
  } catch (error) {
    if (error?.response?.status === 401) {
      limpiarSesion()
      return null
    }

    return local
  }
}

export function rutaPorRol(rol) {
  const mapa = {
    admin: '/admin',
    recepcion: '/recepcion',
    veterinario: '/veterinario',
    tecnico: '/tecnico',
    cliente: '/dueno',
  }

  return mapa[rol] || '/'
}
