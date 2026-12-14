import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'
import { usuarioDesdeApi } from '../dto/usuarioDto'
import { validarEmail } from '../utils/validaciones'

function fallo(error) {
  return { ok: false, error: error?.mensajeUsuario || mensajeDeError(error) }
}

export async function listarUsuariosParaAdmin() {
  try {
    const { data } = await clienteAxios.get('/usuarios')
    const filas = Array.isArray(data?.usuarios) ? data.usuarios : []
    return { ok: true, usuarios: filas.map(usuarioDesdeApi) }
  } catch (error) {
    return { ...fallo(error), usuarios: [] }
  }
}

export async function listarVeterinarios() {
  try {
    const { data } = await clienteAxios.get('/usuarios/veterinarios')
    const filas = Array.isArray(data?.veterinarios) ? data.veterinarios : []
    return { ok: true, veterinarios: filas }
  } catch (error) {
    return { ...fallo(error), veterinarios: [] }
  }
}

export async function listarTecnicos() {
  try {
    const { data } = await clienteAxios.get('/usuarios/tecnicos')
    const filas = Array.isArray(data?.tecnicos) ? data.tecnicos : []
    return { ok: true, tecnicos: filas }
  } catch (error) {
    return { ...fallo(error), tecnicos: [] }
  }
}

export async function crearUsuarioAdmin(datos) {
  const nombre = (datos.nombre || '').trim()
  const correo = (datos.correo || '').trim().toLowerCase()
  const contrasena = datos.contrasena || datos.clave || ''
  const rol = datos.rol || 'cliente'

  if (!nombre || !correo || contrasena.length < 8) {
    return {
      ok: false,
      error: 'Completa nombre, correo y una contraseña de al menos 8 caracteres.',
    }
  }

  try {
    const { data } = await clienteAxios.post('/usuarios', {
      nombre,
      correo,
      contrasena,
      rol,
    })
    return { ok: true, usuario: usuarioDesdeApi(data.usuario) }
  } catch (error) {
    return fallo(error)
  }
}

export async function obtenerUsuarioPorId(id) {
  if (!id) {
    return { ok: false, error: 'No hay una cuenta para consultar.', usuario: null }
  }

  try {
    const { data } = await clienteAxios.get(`/usuarios/${id}`)
    return { ok: true, usuario: usuarioDesdeApi(data.usuario) }
  } catch (error) {
    return { ...fallo(error), usuario: null }
  }
}

/** Actualiza nombre y correo de la cuenta autenticada. Nunca envía el rol. */
export async function actualizarPerfilPropio(id, datos) {
  const nombre = (datos.nombre || '').trim()
  const correo = (datos.correo || '').trim().toLowerCase()

  if (!id) {
    return { ok: false, error: 'No hay una sesión activa.' }
  }

  if (!nombre || nombre.length > 100) {
    return { ok: false, error: 'El nombre debe tener entre 1 y 100 caracteres.' }
  }

  if (!validarEmail(correo) || correo.length > 254) {
    return { ok: false, error: 'Escribe un correo válido.' }
  }

  try {
    const { data } = await clienteAxios.patch(`/usuarios/${id}`, {
      nombre,
      correo,
    })

    return {
      ok: true,
      mensaje: data.mensaje || 'Datos actualizados correctamente',
      usuario: usuarioDesdeApi(data.usuario),
    }
  } catch (error) {
    return fallo(error)
  }
}

// El nombre viaja por PATCH y el rol por PUT.
// Desactivar y volver a activar usan su propia ruta.
// React llama a Express y Express actualiza la fila en PostgreSQL.
export async function actualizarUsuarioAdmin(usuario, datos) {
  const id = usuario.id
  const nombre = (datos.nombre || '').trim()
  const rol = datos.rol
  const activo = datos.activo

  try {
    if (nombre && nombre !== usuario.nombre) {
      await clienteAxios.patch(`/usuarios/${id}`, { nombre })
    }

    if (rol && rol !== usuario.rol) {
      await clienteAxios.put(`/usuarios/${id}`, { rol })
    }

    if (activo === false && usuario.activo !== false) {
      await clienteAxios.patch(`/usuarios/${id}/desactivar`)
    }

    if (activo === true && usuario.activo === false) {
      await clienteAxios.patch(`/usuarios/${id}/activar`)
    }

    return { ok: true }
  } catch (error) {
    return fallo(error)
  }
}
