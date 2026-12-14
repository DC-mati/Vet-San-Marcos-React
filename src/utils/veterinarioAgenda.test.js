import { describe, expect, it } from 'vitest'

import { ESTADOS_CITA } from './estadosCita'
import { fechaIsoHoy } from './fechasCita'
import {
  citasHoyOrdenadas,
  metricasVeterinario,
  proximaAtencionVeterinario,
} from './veterinarioAgenda'

const hoy = fechaIsoHoy()

const citas = [
  {
    id: '1',
    estado: ESTADOS_CITA.confirmada,
    fecha: hoy,
    hora: '14:00',
    fechaHora: `${hoy}T17:00:00.000Z`,
    nombreMascota: 'Luna',
    servicio: 'Consulta',
  },
  {
    id: '2',
    estado: ESTADOS_CITA.confirmada,
    fecha: hoy,
    hora: '09:00',
    fechaHora: `${hoy}T12:00:00.000Z`,
    nombreMascota: 'Max',
    servicio: 'Control',
  },
]

describe('metricasVeterinario', () => {
  it('calcula métricas desde citas asignadas', () => {
    const m = metricasVeterinario(citas)
    expect(m.hoy).toBe(2)
    expect(m.confirmadas).toBe(2)
  })
})

describe('citasHoyOrdenadas', () => {
  it('ordena por hora', () => {
    const lista = citasHoyOrdenadas(citas)
    expect(lista[0].hora).toBe('09:00')
    expect(lista[1].hora).toBe('14:00')
  })
})

describe('proximaAtencionVeterinario', () => {
  it('prioriza confirmadas próximas', () => {
    const p = proximaAtencionVeterinario(citas)
    expect(p?.nombreMascota).toBe('Max')
  })
})