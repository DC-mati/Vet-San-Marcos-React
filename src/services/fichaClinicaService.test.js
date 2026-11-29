import { beforeEach, describe, expect, it, vi } from 'vitest'

import clienteAxios from '../api/clienteAxios'
import { listarAtencionesMascota, registrarAtencion } from './fichaClinicaService'

describe('fichaClinicaService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('registra atención con cita opcional', async () => {
    clienteAxios.post.mockResolvedValueOnce({
      data: { id: 'a1', motivo: 'Control' },
    })
    const r = await registrarAtencion('m1', { motivo: 'Control', citaId: 'c1' })
    expect(r.ok).toBe(true)
    expect(clienteAxios.post).toHaveBeenCalledWith('/mascotas/m1/atenciones', {
      motivo: 'Control',
      citaId: 'c1',
    })
  })

  it('lista historial de atenciones', async () => {
    clienteAxios.get.mockResolvedValueOnce({ data: [{ id: 'a1', motivo: 'X' }] })
    const r = await listarAtencionesMascota('m1')
    expect(r.atenciones).toHaveLength(1)
  })
})