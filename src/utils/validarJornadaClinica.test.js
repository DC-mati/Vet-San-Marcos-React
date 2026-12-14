import { describe, expect, it } from 'vitest'

import { validarJornadaClinica, crearJornadaInicialVacia } from './validarJornadaClinica'

describe('validarJornadaClinica', () => {
  it('rechaza apertura posterior al cierre', () => {
    const jornadas = crearJornadaInicialVacia().map((j) =>
      j.diaSemana === 1
        ? { ...j, activo: true, horaApertura: '18:00', horaCierre: '09:00' }
        : j,
    )
    const resultado = validarJornadaClinica({ jornadas, pausas: [] })
    expect(resultado.ok).toBe(false)
  })

  it('rechaza descanso fuera de la jornada', () => {
    const jornadas = crearJornadaInicialVacia().map((j) =>
      j.diaSemana === 1
        ? { ...j, activo: true, horaApertura: '09:00', horaCierre: '12:00' }
        : j,
    )
    const resultado = validarJornadaClinica({
      jornadas,
      pausas: [{ diaSemana: 1, horaInicio: '11:30', horaFin: '13:00' }],
    })
    expect(resultado.ok).toBe(false)
  })

  it('acepta jornada válida con día activo', () => {
    const jornadas = crearJornadaInicialVacia().map((j) =>
      j.diaSemana === 2
        ? { ...j, activo: true, horaApertura: '10:00', horaCierre: '19:00' }
        : j,
    )
    const resultado = validarJornadaClinica({
      jornadas,
      pausas: [{ diaSemana: 2, horaInicio: '13:00', horaFin: '14:00' }],
    })
    expect(resultado.ok).toBe(true)
  })
})