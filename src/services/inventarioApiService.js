import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'

export const INVENTARIO_PG =
  String(import.meta.env.VITE_INVENTARIO_PG ?? 'true').toLowerCase() !== 'false'

function fallo(error) {
  return { ok: false, error: error?.mensajeUsuario || mensajeDeError(error) }
}

export async function obtenerResumenInventario() {
  try {
    const { data } = await clienteAxios.get('/inventario/resumen')
    return { ok: true, resumen: data }
  } catch (error) {
    return fallo(error)
  }
}

export async function listarProductosInventario(params = {}) {
  try {
    const { data } = await clienteAxios.get('/inventario/productos', { params })
    return { ok: true, productos: Array.isArray(data) ? data : [] }
  } catch (error) {
    return { ...fallo(error), productos: [] }
  }
}

export async function obtenerProductoInventario(id) {
  try {
    const { data } = await clienteAxios.get(`/inventario/productos/${id}`)
    return { ok: true, producto: data }
  } catch (error) {
    return fallo(error)
  }
}

export async function listarLotesProducto(id, disponibles = false) {
  try {
    const { data } = await clienteAxios.get(`/inventario/productos/${id}/lotes`, {
      params: disponibles ? { disponibles: 'true' } : {},
    })
    return { ok: true, lotes: Array.isArray(data) ? data : [] }
  } catch (error) {
    return { ...fallo(error), lotes: [] }
  }
}

export async function lotesFefo(id) {
  try {
    const { data } = await clienteAxios.get(`/inventario/productos/${id}/lotes-fefo`)
    return { ok: true, lotes: Array.isArray(data) ? data : [] }
  } catch (error) {
    return { ...fallo(error), lotes: [] }
  }
}

export async function alertasInventario() {
  try {
    const { data } = await clienteAxios.get('/inventario/alertas')
    return { ok: true, alertas: data }
  } catch (error) {
    return fallo(error)
  }
}

export async function listarMovimientos(params = {}) {
  try {
    const { data } = await clienteAxios.get('/inventario/movimientos', { params })
    return { ok: true, movimientos: Array.isArray(data) ? data : [] }
  } catch (error) {
    return { ...fallo(error), movimientos: [] }
  }
}

export async function registrarEntradaInventario(cuerpo) {
  try {
    const { data } = await clienteAxios.post('/inventario/movimientos/entrada', cuerpo)
    return { ok: true, resultado: data }
  } catch (error) {
    return fallo(error)
  }
}

export async function registrarSalidaInventario(cuerpo) {
  try {
    const { data } = await clienteAxios.post('/inventario/movimientos/salida', cuerpo)
    return { ok: true, resultado: data }
  } catch (error) {
    return fallo(error)
  }
}

export async function registrarAjusteInventario(cuerpo) {
  try {
    const { data } = await clienteAxios.post('/inventario/movimientos/ajuste', cuerpo)
    return { ok: true, resultado: data }
  } catch (error) {
    return fallo(error)
  }
}