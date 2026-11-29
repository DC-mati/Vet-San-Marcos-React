import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import SeccionTecnicoAsignadoCita from './SeccionTecnicoAsignadoCita'
import { ESTADOS_CITA } from '../../utils/estadosCita'

vi.mock('../../services/tecnicoAsignacionService', () => ({
  listarAsignacionesTecnicoCita: vi.fn(),
  asignarTecnicoACita: vi.fn(),
}))

import {
  asignarTecnicoACita,
  listarAsignacionesTecnicoCita,
} from '../../services/tecnicoAsignacionService'

describe('SeccionTecnicoAsignadoCita', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    vi.clearAllMocks()
    listarAsignacionesTecnicoCita.mockResolvedValue({
      ok: true,
      asignaciones: [],
    })
  })

  it('muestra estado vacío sin técnicos activos', async () => {
    render(
      <SeccionTecnicoAsignadoCita
        citaId="cita-1"
        estadoCita={ESTADOS_CITA.confirmada}
        tecnicos={[]}
        mostrar
      />,
    )
    await waitFor(() => {
      expect(
        screen.getByText(/no hay técnicos activos disponibles/i),
      ).toBeInTheDocument()
    })
  })

  it('asigna y muestra mensaje de éxito', async () => {
    asignarTecnicoACita.mockResolvedValue({ ok: true, duplicado: false })
    listarAsignacionesTecnicoCita
      .mockResolvedValueOnce({ ok: true, asignaciones: [] })
      .mockResolvedValueOnce({
        ok: true,
        asignaciones: [{ tecnicoId: 't1', tecnicoNombre: 'Pablo' }],
      })

    const usuario = userEvent.setup()
    render(
      <SeccionTecnicoAsignadoCita
        citaId="cita-1"
        estadoCita={ESTADOS_CITA.confirmada}
        tecnicos={[{ id: 't1', nombre: 'Pablo' }]}
        mostrar
        onAsignacionGuardada={vi.fn()}
      />,
    )

    await waitFor(() => screen.getByLabelText(/agregar técnico/i))
    await usuario.selectOptions(screen.getByLabelText(/agregar técnico/i), 't1')
    await usuario.click(screen.getByRole('button', { name: /asignar técnico/i }))

    await waitFor(() => {
      expect(screen.getByText(/asignado correctamente/i)).toBeInTheDocument()
    })
    expect(asignarTecnicoACita).toHaveBeenCalledWith('cita-1', 't1')
  })
})