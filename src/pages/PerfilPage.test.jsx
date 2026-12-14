import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import AppProviders from '../context/AppProviders'
import PerfilPage from './PerfilPage'
import { CLAVES } from '../utils/storage'
import clienteAxios from '../api/clienteAxios'

function renderPerfil() {
  localStorage.setItem(
    CLAVES.sesion,
    JSON.stringify({
      accessToken: 'token-de-prueba',
      expiraEn: Date.now() + 60 * 60 * 1000,
      usuario: {
        id: '22222222-2222-4222-8222-222222222222',
        clienteId: 'cliente-prueba',
        correo: 'camila@correo.cl',
        nombre: 'Camila Rojas',
        rol: 'cliente',
      },
    }),
  )

  return render(
    <MemoryRouter>
      <AppProviders>
        <PerfilPage />
      </AppProviders>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
})

describe('PerfilPage', () => {
  it('muestra los datos de la sesión y guarda solo nombre y correo', async () => {
    const usuario = userEvent.setup()
    renderPerfil()

    expect(
      await screen.findByRole('heading', { name: 'Mi perfil' }),
    ).toBeInTheDocument()
    expect(await screen.findByLabelText('Rol')).toHaveValue('Dueño de mascota')
    expect(screen.getByLabelText('Rol')).toBeDisabled()

    await usuario.clear(screen.getByLabelText('Nombre'))
    await usuario.type(screen.getByLabelText('Nombre'), 'Camila Soto')
    await usuario.clear(screen.getByLabelText('Correo'))
    await usuario.type(screen.getByLabelText('Correo'), 'camila.soto@correo.cl')

    clienteAxios.patch.mockResolvedValueOnce({
      data: {
        mensaje: 'Datos actualizados correctamente',
        usuario: {
          id: '22222222-2222-4222-8222-222222222222',
          nombre: 'Camila Soto',
          correo: 'camila.soto@correo.cl',
          rol: 'cliente',
        },
      },
    })

    await usuario.click(screen.getByRole('button', { name: /guardar cambios/i }))

    await waitFor(() => {
      expect(screen.getByText('Datos actualizados correctamente')).toBeInTheDocument()
    })

    expect(clienteAxios.patch).toHaveBeenCalledWith(
      '/usuarios/22222222-2222-4222-8222-222222222222',
      {
        nombre: 'Camila Soto',
        correo: 'camila.soto@correo.cl',
      },
    )
  })

  it('muestra el error de validación sin llamar a la API', async () => {
    const usuario = userEvent.setup()
    renderPerfil()

    const nombre = await screen.findByLabelText('Nombre')
    await usuario.clear(nombre)
    await usuario.click(screen.getByRole('button', { name: /guardar cambios/i }))

    expect(
      await screen.findByText('El nombre debe tener entre 1 y 100 caracteres.'),
    ).toBeInTheDocument()
    expect(clienteAxios.patch).not.toHaveBeenCalled()
  })
})
