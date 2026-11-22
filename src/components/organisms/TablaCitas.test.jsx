import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import TablaCitas from './TablaCitas'

const citaPendiente = {
  id: 'cita-1',
  fecha: '2026-12-01',
  hora: '10:00',
  nombreMascota: 'Luna',
  servicio: 'Consulta general',
  estado: 'Pendiente',
  nombreDueno: 'Ana',
  correoDueno: 'ana@correo.cl',
  precioEstimado: 15000,
}

describe('TablaCitas', () => {
  it('confirma una cita pendiente y no ofrece proponer un horario', () => {
    render(
      <TablaCitas
        modo="admin"
        citas={[citaPendiente]}
        onConfirmar={() => {}}
        onEliminar={() => {}}
      />,
    )

    expect(screen.getAllByRole('button', { name: 'Confirmar' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: 'Proponer horario' })).toBeNull()
    expect(screen.queryByText(/propuesta/i)).toBeNull()
  })
})
