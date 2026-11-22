import { describe, expect, it, vi } from 'vitest'

import clienteAxios from '../api/clienteAxios'
import { CATEGORIA_CATALOGO, servicioDesdeApi } from '../dto/servicioDto'
import {
  actualizarServicio,
  buscarEnLista,
  categoriasDe,
  crearServicio,
  eliminarServicio,
  filtrarPorCategoria,
  listarServicios,
} from './serviciosService'

describe('serviciosService', () => {
  it('transforma el catálogo de la API y cubre alta, edición y baja', async () => {
    // Arrange: fila tal como la devuelve PostgreSQL
    const fila = {
      id: '33333333-3333-4333-8333-333333333333',
      nombre: 'Consulta general',
      descripcion: 'Revisión clínica',
      precio: 15000,
      duracionMin: 30,
      activo: true,
    }
    const servicio = servicioDesdeApi(fila)

    clienteAxios.get.mockResolvedValueOnce({ data: [fila, { ...fila, id: '44444444-4444-4444-8444-444444444444', nombre: 'Vacunación', activo: false }] })
    clienteAxios.post.mockResolvedValueOnce({ data: { ...fila, id: '55555555-5555-4555-8555-555555555555', nombre: 'Control' } })
    clienteAxios.put.mockResolvedValueOnce({ data: { ...fila, precio: 18000 } })
    clienteAxios.delete.mockResolvedValueOnce({ data: '' })

    // Act: listar, filtrar y escribir
    const listado = await listarServicios()
    const busqueda = buscarEnLista(listado.servicios, 'vacuna')
    const porCategoria = filtrarPorCategoria(listado.servicios, CATEGORIA_CATALOGO)
    const alta = await crearServicio({
      nombre: 'Control',
      descripcion: 'Control',
      precio: 8000,
      duracionMin: 15,
      activo: true,
    })
    const edicion = await actualizarServicio(fila.id, {
      nombre: fila.nombre,
      descripcion: fila.descripcion,
      precio: 18000,
      duracionMin: 30,
      activo: true,
    })
    const baja = await eliminarServicio(fila.id)

    // Assert: el DTO conserva los datos reales y el precio editado
    expect(listado.ok).toBe(true)
    expect(servicio.codigo).toBe(fila.id)
    expect(servicio.duracion).toBe('30 min')
    expect(servicio.observaciones).toBe('Revisión clínica')
    expect(categoriasDe(listado.servicios)).toContain(CATEGORIA_CATALOGO)
    expect(porCategoria).toHaveLength(2)
    expect(busqueda[0].nombre).toBe('Vacunación')
    expect(alta.ok).toBe(true)
    expect(edicion.servicio.precio).toBe(18000)
    expect(baja.ok).toBe(true)
    expect(vi.isMockFunction(clienteAxios.post)).toBe(true)
  })
})
