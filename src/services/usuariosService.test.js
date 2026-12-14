import { describe, expect, it } from 'vitest'

import clienteAxios from '../api/clienteAxios'
import {
  actualizarPerfilPropio,
  obtenerUsuarioPorId,
} from './usuariosService'

describe('usuariosService perfil propio', () => {
  it('consulta la cuenta por identificador', async () => {
    clienteAxios.get.mockResolvedValueOnce({
      data: {
        usuario: {
          id: '22222222-2222-4222-8222-222222222222',
          nombre: 'Camila Rojas',
          correo: 'camila@correo.cl',
          rol: 'cliente',
        },
      },
    })

    const resultado = await obtenerUsuarioPorId(
      '22222222-2222-4222-8222-222222222222',
    )

    expect(resultado.ok).toBe(true)
    expect(resultado.usuario.nombre).toBe('Camila Rojas')
    expect(clienteAxios.get).toHaveBeenCalledWith(
      '/usuarios/22222222-2222-4222-8222-222222222222',
    )
  })

  it('actualiza nombre y correo sin enviar el rol', async () => {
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

    const resultado = await actualizarPerfilPropio(
      '22222222-2222-4222-8222-222222222222',
      {
        nombre: ' Camila Soto ',
        correo: ' CAMILA.SOTO@CORREO.CL ',
        rol: 'admin',
      },
    )

    expect(resultado.ok).toBe(true)
    expect(resultado.usuario.nombre).toBe('Camila Soto')
    expect(clienteAxios.patch).toHaveBeenCalledWith(
      '/usuarios/22222222-2222-4222-8222-222222222222',
      {
        nombre: 'Camila Soto',
        correo: 'camila.soto@correo.cl',
      },
    )
    expect(clienteAxios.patch.mock.calls[0][1]).not.toHaveProperty('rol')
  })

  it('rechaza un correo inválido sin llamar a la API', async () => {
    const resultado = await actualizarPerfilPropio(
      '22222222-2222-4222-8222-222222222222',
      { nombre: 'Camila', correo: 'correo-invalido' },
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.error).toBe('Escribe un correo válido.')
    expect(clienteAxios.patch).not.toHaveBeenCalled()
  })
})
