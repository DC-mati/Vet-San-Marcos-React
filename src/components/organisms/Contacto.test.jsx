import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import ContactSection from './Contacto'

describe('Contacto mapa', () => {
  it('muestra un mapa referencial de Rancagua sin marcador de calle', () => {
    render(
      <MemoryRouter>
        <ContactSection tituloPrincipal />
      </MemoryRouter>,
    )

    const mapa = screen.getByTitle('Mapa referencial de Rancagua')
    expect(mapa).toHaveAttribute(
      'src',
      expect.stringContaining('openstreetmap.org/export/embed.html'),
    )
    expect(mapa.getAttribute('src')).not.toContain('marker=')
    expect(
      screen.getByText(/mapa referencial de la ciudad/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/Rancagua/)).toBeInTheDocument()
  })
})
