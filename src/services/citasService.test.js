import { describe, expect, it } from 'vitest'

import clienteAxios from '../api/clienteAxios'
import { citaDesdeApi } from '../dto/citaDto'
import {
  cambiarEstadoCita,
  cancelarCita,
  crearCita,
  validarDatosNuevaCita,
} from './citasService'
import { ESTADOS_CITA } from '../utils/estadosCita'

const servicioId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const mascotaId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'

describe('citasService', () => {
  it('valida la solicitud y traduce la cita que devuelve la API', async () => {
    // Arrange: una cita futura y la fila de respuesta
    const manana = new Date(Date.now() + 48 * 60 * 60 * 1000)
    const fecha = manana.toISOString().slice(0, 10)
    const solicitud = {
      fecha,
      hora: '10:00',
      mascotaId,
      codigoServicio: servicioId,
      observaciones: 'Control',
    }
    const fila = {
      id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      clienteId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
      mascotaId,
      mascotaNombre: 'Firulais',
      servicioId,
      servicioNombre: 'Consulta general',
      veterinarioId: null,
      fechaHora: `${fecha}T13:00:00.000Z`,
      motivo: 'Control',
      precio: 15000,
      estado: 'pendiente',
      clienteNombre: 'Dueño prueba',
      clienteCorreo: 'dueno@test.cl',
    }

    clienteAxios.post.mockResolvedValueOnce({ data: fila })
    clienteAxios.patch
      .mockResolvedValueOnce({ data: { mensaje: 'ok', cita: { ...fila, estado: 'confirmada' } } })
      .mockResolvedValueOnce({ data: { mensaje: 'ok', cita: { ...fila, estado: 'cancelada' } } })

    // Act
    const sinMascota = validarDatosNuevaCita({
      fecha,
      hora: '10:00',
      codigoServicio: servicioId,
    })
    const creada = await crearCita(solicitud)
    const confirmada = await cambiarEstadoCita(fila.id, ESTADOS_CITA.confirmada, {
      veterinarioId: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    })
    const propuesta = await cambiarEstadoCita(fila.id, ESTADOS_CITA.propuesta)
    const cancelada = await cancelarCita(fila.id)
    const visible = citaDesdeApi(fila)

    // Assert
    expect(sinMascota.ok).toBe(false)
    expect(creada.ok).toBe(true)
    expect(creada.cita.estado).toBe('Pendiente')
    expect(creada.cita.correoDueno).toBe('dueno@test.cl')
    expect(confirmada.cita.estado).toBe('Confirmada')
    expect(propuesta.ok).toBe(false)
    expect(cancelada.cita.estado).toBe('Cancelada')
    expect(visible.nombreMascota).toBe('Firulais')
    expect(clienteAxios.post).toHaveBeenCalledTimes(1)
  })
})
