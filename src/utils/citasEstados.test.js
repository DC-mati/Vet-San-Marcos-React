import { describe, expect, it } from 'vitest'

import { puedeCancelarCita, puedeProponerHorario } from './citasEstados'
import { ESTADOS_CITA } from './estadosCita'

describe('citasEstados', () => {
  it('no habilita proponer horario en ningún estado', () => {
    expect(puedeProponerHorario({ estado: ESTADOS_CITA.pendiente })).toBe(false)
    expect(puedeProponerHorario({ estado: ESTADOS_CITA.confirmada })).toBe(false)
    expect(puedeProponerHorario(null)).toBe(false)
  })

  it('permite cancelar solo pendientes y confirmadas', () => {
    expect(puedeCancelarCita({ estado: ESTADOS_CITA.pendiente })).toBe(true)
    expect(puedeCancelarCita({ estado: ESTADOS_CITA.confirmada })).toBe(true)
    expect(puedeCancelarCita({ estado: ESTADOS_CITA.realizada })).toBe(false)
    expect(puedeCancelarCita({ estado: ESTADOS_CITA.cancelada })).toBe(false)
  })
})
