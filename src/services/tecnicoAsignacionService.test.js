import { beforeEach, describe, expect, it, vi } from 'vitest'

import clienteAxios from '../api/clienteAxios'
import {
  asignarTecnicoACita,
  listarAsignacionesTecnicoCita,
} from './tecnicoAsignacionService'

describe('tecnicoAsignacionService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lista asignaciones de una cita', async () => {
    clienteAxios.get.mockResolvedValueOnce({
      data: { asignaciones: [{ tecnicoId: 't1', tecnicoNombre: 'Ana' }] },
    })
    const r = await listarAsignacionesTecnicoCita('cita-1')
    expect(r.ok).toBe(true)
    expect(r.asignaciones).toHaveLength(1)
    expect(clienteAxios.get).toHaveBeenCalledWith('/citas/cita-1/asignaciones-tecnico')
  })

  it('asigna técnico y detecta duplicado', async () => {
    clienteAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { ok: true, duplicado: true, citaId: 'c1', tecnicoId: 't1' },
    })
    const r = await asignarTecnicoACita('c1', 't1')
    expect(r.ok).toBe(true)
    expect(r.duplicado).toBe(true)
  })
})