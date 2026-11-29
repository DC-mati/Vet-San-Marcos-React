import { describe, expect, it } from 'vitest'

import { ESTADOS_CITA } from './estadosCita'
import { fechaIsoHoy } from './fechasCita'
import {
  citasVacunacionOProcedimiento,
  filtrarAgendaTecnico,
  metricasTecnico,
} from './tecnicoAgenda'

const hoy = fechaIsoHoy()

describe('metricasTecnico', () => {
  it('no inventa alertas de inventario', () => {
    const m = metricasTecnico(
      [{ id: '1', estado: ESTADOS_CITA.confirmada, fecha: hoy, hora: '10:00' }],
      [{ id: 't1', estado: 'pendiente' }],
    )
    expect(m.alertasInventario).toBe(0)
    expect(m.hoy).toBe(1)
    expect(m.procedimientosPendientes).toBe(1)
  })
})

describe('filtrarAgendaTecnico', () => {
  it('respeta filtro de fecha y estado', () => {
    const lista = filtrarAgendaTecnico(
      [
        {
          id: '1',
          estado: ESTADOS_CITA.confirmada,
          fecha: hoy,
          hora: '09:00',
        },
        {
          id: '2',
          estado: ESTADOS_CITA.pendiente,
          fecha: hoy,
          hora: '11:00',
        },
      ],
      { fechaDia: hoy, estado: ESTADOS_CITA.confirmada },
    )
    expect(lista).toHaveLength(1)
    expect(lista[0].id).toBe('1')
  })
})

describe('citasVacunacionOProcedimiento', () => {
  it('filtra por nombre de servicio sin inventar registros', () => {
    const lista = citasVacunacionOProcedimiento([
      { servicio: 'Vacunación antirrábica' },
      { servicio: 'Consulta general' },
    ])
    expect(lista).toHaveLength(1)
  })
})