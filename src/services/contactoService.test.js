import { describe, expect, it } from 'vitest'

import clienteAxios from '../api/clienteAxios'
import {
  cambiarEstadoMensajeContacto,
  enviarMensajeContacto,
  listarMensajesContacto,
} from './contactoService'

function datosValidos(overrides = {}) {
  return {
    nombre: ' Matías Soto ',
    correo: ' MATIAS@EXAMPLE.COM ',
    telefono: '+56912345678',
    motivo: 'Servicio',
    mensaje: ' Necesito información sobre una consulta. ',
    ...overrides,
  }
}

describe('contactoService', () => {
  it('envía los datos normalizados y agrega el teléfono al mensaje', async () => {
    const contacto = {
      id: 'contacto-prueba',
      estado: 'nuevo',
    }

    clienteAxios.post.mockResolvedValueOnce({
      data: { contacto },
    })

    const resultado = await enviarMensajeContacto(datosValidos())

    expect(resultado.ok).toBe(true)
    expect(resultado.contacto).toEqual(contacto)

    expect(clienteAxios.post).toHaveBeenCalledWith('/contacto', {
      nombre: 'Matías Soto',
      correo: 'matias@example.com',
      asunto: 'Consulta por servicio',
      mensaje:
        'Teléfono de contacto: +56912345678 | Necesito información sobre una consulta.',
    })
  })

  it('envía el mensaje sin teléfono cuando el campo está vacío', async () => {
    clienteAxios.post.mockResolvedValueOnce({
      data: { contacto: { estado: 'nuevo' } },
    })

    const resultado = await enviarMensajeContacto(
      datosValidos({
        telefono: '',
        motivo: 'Cita',
      }),
    )

    expect(resultado.ok).toBe(true)
    expect(clienteAxios.post).toHaveBeenCalledWith('/contacto', {
      nombre: 'Matías Soto',
      correo: 'matias@example.com',
      asunto: 'Consulta por cita',
      mensaje: 'Necesito información sobre una consulta.',
    })
  })

  it('rechaza los campos obligatorios vacíos', async () => {
    const resultado = await enviarMensajeContacto(
      datosValidos({ nombre: '   ' }),
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.error).toBe(
      'Completa todos los campos obligatorios.',
    )
    expect(clienteAxios.post).not.toHaveBeenCalled()
  })

  it('rechaza un correo electrónico inválido', async () => {
    const resultado = await enviarMensajeContacto(
      datosValidos({ correo: 'correo-invalido' }),
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.error).toBe(
      'Escribe un correo electrónico válido.',
    )
    expect(clienteAxios.post).not.toHaveBeenCalled()
  })

  it('rechaza un motivo que no está permitido', async () => {
    const resultado = await enviarMensajeContacto(
      datosValidos({ motivo: 'Desconocido' }),
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.error).toBe(
      'Selecciona un motivo válido.',
    )
    expect(clienteAxios.post).not.toHaveBeenCalled()
  })

  it('rechaza un nombre que supera los 100 caracteres', async () => {
    const resultado = await enviarMensajeContacto(
      datosValidos({ nombre: 'A'.repeat(101) }),
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.error).toBe(
      'El nombre no puede superar los 100 caracteres.',
    )
    expect(clienteAxios.post).not.toHaveBeenCalled()
  })

  it('rechaza un mensaje final que supera los 5000 caracteres', async () => {
    const resultado = await enviarMensajeContacto(
      datosValidos({ mensaje: 'A'.repeat(5000) }),
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.error).toBe(
      'El mensaje no puede superar los 5000 caracteres.',
    )
    expect(clienteAxios.post).not.toHaveBeenCalled()
  })

  it('devuelve el mensaje de error entregado por el backend', async () => {
    const errorApi = new Error('Error de solicitud')

    errorApi.response = {
      status: 400,
      data: {
        error: 'El mensaje no cumple las condiciones.',
      },
    }

    clienteAxios.post.mockRejectedValueOnce(errorApi)

    const resultado = await enviarMensajeContacto(datosValidos())

    expect(resultado.ok).toBe(false)
    expect(resultado.error).toBe(
      'El mensaje no cumple las condiciones.',
    )
  })

  it('lista mensajes de contacto para administración', async () => {
    clienteAxios.get.mockResolvedValueOnce({
      data: {
        mensajes: [{ id: 'm1', estado: 'nuevo' }],
        paginacion: { total: 1, pagina: 1, limite: 50, totalPaginas: 1 },
      },
    })

    const resultado = await listarMensajesContacto({ estado: 'nuevo' })

    expect(resultado.ok).toBe(true)
    expect(resultado.mensajes).toHaveLength(1)
    expect(clienteAxios.get).toHaveBeenCalledWith('/contacto', {
      params: { pagina: 1, limite: 20, estado: 'nuevo' },
    })
  })

  it('actualiza el estado de un mensaje', async () => {
    clienteAxios.patch.mockResolvedValueOnce({
      data: { contacto: { id: 'm1', estado: 'leido' } },
    })

    const resultado = await cambiarEstadoMensajeContacto('m1', 'leido')

    expect(resultado.ok).toBe(true)
    expect(clienteAxios.patch).toHaveBeenCalledWith('/contacto/m1/estado', {
      estado: 'leido',
    })
  })
})