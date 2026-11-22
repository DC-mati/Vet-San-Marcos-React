import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'
import { usuarioDesdeApi } from '../dto/usuarioDto'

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

/**
 * El nombre viaja por PATCH y el rol por PUT.
 * Desactivar usa la ruta específica. La API no vuelve a activar una cuenta.
 */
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
      return {
        ok: false,
        error: 'La API no permite volver a activar una cuenta desactivada.',
      }
    }

    return { ok: true }
  } catch (error) {
    return fallo(error)
  }
}
