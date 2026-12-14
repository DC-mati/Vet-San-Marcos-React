import { describe, expect, it } from 'vitest'

import {
  filtrarCitasDelDueno,
  filtrarCitasPorCorreo,
  listarProximasCitas,
  resumenCitasDueno,
} from './citasDueno'

describe('citasDueno', () => {
  it('filtra resume y ordena citas del dueño autenticado', () => {
    // Arrange: citas de dos dueños y fecha de referencia
    const citas = [
      {
        id: 'a',
        fecha: '25/10/2026',
        hora: '10:00',
        correoDueno: 'uno@correo.cl',
        estado: 'Pendiente',
      },
      {
        id: 'b',
        fecha: '30/10/2026',
        hora: '11:00',
        correoDueno: 'dos@correo.cl',
        estado: 'Confirmada',
      },
      {
        id: 'c',
        fecha: '01/11/2026',
        hora: '09:00',
        correoDueno: 'uno@correo.cl',
        estado: 'Confirmada',
      },
    ]
    const hoy = new Date(2026, 9, 23)

    // Act: utilidades usadas en el panel del dueño
    const delUno = filtrarCitasPorCorreo(citas, 'uno@correo.cl')
    const resumen = resumenCitasDueno(delUno, hoy)
    const proximas = listarProximasCitas(delUno, hoy)

    // Assert: métricas del dashboard del dueño
    expect(delUno).toHaveLength(2)
    expect(resumen.pendientes).toBe(1)
    expect(resumen.confirmadas).toBe(1)
    expect(resumen.proximas).toBe(2)
    expect(proximas.map((c) => c.id)).toEqual(['a', 'c'])
  })

  it('asocia citas del dueño por clienteId o por listado del servidor', () => {
    const clienteId = '43683fa1-45fd-4629-8bc4-9a69584cf449'
    const cita = {
      id: 'd476eded-c627-43f0-8150-d4bbff2f62c7',
      clienteId,
      correoDueno: '',
      fecha: '2026-12-15',
      hora: '10:00',
      estado: 'Pendiente',
    }
    const usuario = {
      rol: 'cliente',
      clienteId,
      correo: 'hdjea8@gmail.com',
    }

    expect(filtrarCitasDelDueno([cita], usuario)).toEqual([cita])
  })
})
