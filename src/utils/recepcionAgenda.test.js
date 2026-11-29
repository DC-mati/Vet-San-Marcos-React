import { describe, expect, it } from 'vitest'

import { ESTADOS_CITA } from './estadosCita'
import { fechaIsoHoy } from './fechasCita'
import { filtrarCitasRecepcion, metricasRecepcion } from './recepcionAgenda'

const hoy = fechaIsoHoy()

const citasEjemplo = [
  {
    id: '1',
    estado: ESTADOS_CITA.pendiente,
    fecha: hoy,
    hora: '10:00',
    nombreMascota: 'Luna',
    nombreDueno: 'Ana',
    correoDueno: 'ana@test.cl',
    servicio: 'Consulta',
    servicioId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    veterinarioId: null,
    fechaHora: `${hoy}T13:00:00.000Z`,
  },
  {
    id: '2',
    estado: ESTADOS_CITA.confirmada,
    fecha: hoy,
    hora: '11:00',
    nombreMascota: 'Max',
    nombreDueno: 'Pedro',
    correoDueno: 'pedro@test.cl',
    servicio: 'Vacuna',
    servicioId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    veterinarioId: '55555555-5555-4555-8555-555555555555',
    fechaHora: `${hoy}T14:00:00.000Z`,
  },
  {
    id: '3',
    estado: ESTADOS_CITA.cancelada,
    fecha: hoy,
    hora: '09:00',
    nombreMascota: 'Mishi',
    nombreDueno: 'Luis',
    servicio: 'Consulta',
    fechaHora: `${hoy}T12:00:00.000Z`,
  },
]

describe('metricasRecepcion', () => {
  it('cuenta estados reales sin inventar', () => {
    const m = metricasRecepcion(citasEjemplo)
    expect(m.pendientes).toBe(1)
    expect(m.confirmadas).toBe(1)
    expect(m.canceladas).toBe(1)
    expect(m.hoy).toBe(3)
  })
})

describe('filtrarCitasRecepcion', () => {
  it('filtra por texto de mascota', () => {
    const r = filtrarCitasRecepcion(citasEjemplo, {
      estado: 'todas',
      textoBusqueda: 'luna',
    })
    expect(r).toHaveLength(1)
    expect(r[0].nombreMascota).toBe('Luna')
  })

  it('filtra por estado confirmada', () => {
    const r = filtrarCitasRecepcion(citasEjemplo, {
      estado: ESTADOS_CITA.confirmada,
    })
    expect(r).toHaveLength(1)
  })
})