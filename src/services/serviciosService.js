import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'
import {
  CATEGORIA_CATALOGO,
  servicioDesdeApi,
  servicioHaciaApi,
} from '../dto/servicioDto'

function fallo(error) {
  return { ok: false, error: error?.mensajeUsuario || mensajeDeError(error) }
}

/** Servicios visibles para quien llama: activos si no hay sesión de personal. */
export async function listarServicios() {
  try {
    const { data } = await clienteAxios.get('/servicios')
    const filas = Array.isArray(data) ? data : []
    return { ok: true, servicios: filas.map(servicioDesdeApi) }
  } catch (error) {
    return { ...fallo(error), servicios: [] }
  }
}

export function buscarEnLista(lista, termino) {
  const texto = (termino || '').trim().toLowerCase()
  if (!texto) {
    return lista
  }

  return lista.filter((servicio) => {
    const nombre = (servicio.nombre || '').toLowerCase()
    const categoria = (servicio.categoria || '').toLowerCase()
    const descripcion = (servicio.descripcion || servicio.observaciones || '').toLowerCase()
    return nombre.includes(texto) || categoria.includes(texto) || descripcion.includes(texto)
  })
}

export function filtrarPorCategoria(lista, categoria) {
  if (!categoria) {
    return lista
  }

  return lista.filter((servicio) => servicio.categoria === categoria)
}

export function categoriasDe(lista) {
  return [...new Set(lista.map((servicio) => servicio.categoria).filter(Boolean))].sort()
}

export async function crearServicio(datos) {
  const cuerpo = servicioHaciaApi({ ...datos, activo: datos.activo !== false })

  if (cuerpo.nombre.length < 2) {
    return { ok: false, error: 'El nombre debe tener entre 2 y 100 caracteres.' }
  }

  if (!Number.isFinite(cuerpo.precio) || cuerpo.precio < 0) {
    return { ok: false, error: 'El precio debe ser un número mayor o igual que cero.' }
  }

  if (!Number.isInteger(cuerpo.duracionMin) || cuerpo.duracionMin < 5 || cuerpo.duracionMin > 480) {
    return { ok: false, error: 'La duración debe ser un entero entre 5 y 480 minutos.' }
  }

  try {
    const { data } = await clienteAxios.post('/servicios', cuerpo)
    return { ok: true, servicio: servicioDesdeApi(data) }
  } catch (error) {
    return fallo(error)
  }
}

export async function actualizarServicio(id, datos) {
  const cuerpo = servicioHaciaApi(datos)

  try {
    const { data } = await clienteAxios.put(`/servicios/${id}`, cuerpo)
    return { ok: true, servicio: servicioDesdeApi(data) }
  } catch (error) {
    return fallo(error)
  }
}

export async function eliminarServicio(id) {
  try {
    await clienteAxios.delete(`/servicios/${id}`)
    return { ok: true }
  } catch (error) {
    return fallo(error)
  }
}

export { CATEGORIA_CATALOGO }
