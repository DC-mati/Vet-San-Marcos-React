import { describe, expect, it } from 'vitest'

import { mensajeDeError } from './erroresApi'

describe('mensajeDeError', () => {
  it('muestra el texto de un conflicto 409', () => {
    const error = {
      response: {
        status: 409,
        data: { error: 'El veterinario ya tiene una cita en ese horario' },
      },
    }

    expect(mensajeDeError(error)).toBe('El veterinario ya tiene una cita en ese horario')
  })

  it('explica una sesión vencida cuando la API no manda texto', () => {
    const error = { response: { status: 401, data: {} } }
    expect(mensajeDeError(error)).toBe('Debes iniciar sesión o tu sesión venció.')
  })

  it('indica que el backend no responde cuando no hay respuesta HTTP', () => {
    const error = { message: 'Network Error' }
    expect(mensajeDeError(error)).toBe(
      'No se pudo conectar con la API. Comprueba que el backend local esté en ejecución.',
    )
  })

  it('trata un status 0 de CORS como fallo de conexión', () => {
    const error = { response: { status: 0, data: {} } }
    expect(mensajeDeError(error)).toBe(
      'No se pudo conectar con la API. Comprueba que el backend local esté en ejecución.',
    )
  })

  it('explica credenciales incorrectas en el login sin texto de la API', () => {
    const error = {
      config: { url: '/auth/login' },
      response: { status: 401, data: {} },
    }
    expect(mensajeDeError(error)).toBe('Correo o contraseña incorrectos.')
  })
})
