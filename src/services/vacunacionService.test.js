import { describe, expect, it, vi } from 'vitest'
import clienteAxios from '../api/clienteAxios'
import { etiquetaEstadoProxima, listarVacunasMascota } from './vacunacionService'

describe('vacunacionService', () => {
  it('etiquetaEstadoProxima', () => {
    expect(etiquetaEstadoProxima('vencida').variante).toBe('danger')
    expect(etiquetaEstadoProxima('proxima').variante).toBe('warning')
  })

  it('listarVacunasMascota parsea historial', async () => {
    vi.spyOn(clienteAxios, 'get').mockResolvedValue({
      data: { historial: [{ id: '1', nombreVacuna: 'Triple' }], proximasRegistradas: [] },
    })
    const r = await listarVacunasMascota('mascota-1')
    expect(r.ok).toBe(true)
    expect(r.historial).toHaveLength(1)
  })
})