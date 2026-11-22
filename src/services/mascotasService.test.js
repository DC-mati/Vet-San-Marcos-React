import { describe, expect, it } from 'vitest'

import clienteAxios from '../api/clienteAxios'
import {
  actualizarMascota,
  crearMascota,
  desactivarMascota,
  listarMascotas,
} from './mascotasService'

const mascotaApi = {
  id: '66666666-6666-4666-8666-666666666666',
  clienteId: '77777777-7777-4777-8777-777777777777',
  nombre: 'Luna',
  especie: 'Perro',
  raza: 'Mestizo',
  sexo: 'Hembra',
  tutorCorreo: 'uno@correo.cl',
  activo: true,
}

describe('mascotasService', () => {
  it('lista, registra, edita y desactiva usando la API', async () => {
    // Arrange: respuestas del controlador de mascotas
    clienteAxios.get.mockResolvedValueOnce({
      data: [mascotaApi, { ...mascotaApi, id: '88888888-8888-4888-8888-888888888888', nombre: 'Michi', tutorCorreo: 'dos@correo.cl' }],
    })
    clienteAxios.post.mockResolvedValueOnce({ data: mascotaApi })
    clienteAxios.patch
      .mockResolvedValueOnce({ data: { ...mascotaApi, nombre: 'Luna María' } })
      .mockResolvedValueOnce({ data: { ...mascotaApi, activo: false } })

    // Act
    const listado = await listarMascotas()
    const alta = await crearMascota({ nombre: 'Luna', especie: 'Perro', raza: 'Mestizo' })
    const edicion = await actualizarMascota(mascotaApi.id, { nombre: 'Luna María', especie: 'Perro' })
    const baja = await desactivarMascota(mascotaApi.id)
    const invalida = await crearMascota({ nombre: '', especie: 'Perro' })

    // Assert: el dueño queda en el correo que envía la API y no se llama a la red si faltan datos
    expect(listado.mascotas).toHaveLength(2)
    expect(listado.mascotas[0].tutorCorreo).toBe('uno@correo.cl')
    expect(alta.ok).toBe(true)
    expect(alta.mascota.nombre).toBe('Luna')
    expect(edicion.mascota.nombre).toBe('Luna María')
    expect(baja.ok).toBe(true)
    expect(invalida.ok).toBe(false)
    expect(clienteAxios.post).toHaveBeenCalledTimes(1)
  })
})
