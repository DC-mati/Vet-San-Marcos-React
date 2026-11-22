import { describe, expect, it } from 'vitest'

import { puedeProponerHorario } from './citasEstados'
import { ESTADOS_CITA } from './estadosCita'

describe('citasEstados', () => {
  it('no habilita proponer horario en ningún estado', () => {
    expect(puedeProponerHorario({ estado: ESTADOS_CITA.pendiente })).toBe(false)
    expect(puedeProponerHorario({ estado: ESTADOS_CITA.confirmada })).toBe(false)
    expect(puedeProponerHorario(null)).toBe(false)
  })
})
