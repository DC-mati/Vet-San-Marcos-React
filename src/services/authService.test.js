import { beforeEach, describe, expect, it } from 'vitest'

import clienteAxios from '../api/clienteAxios'
import {
  cerrarSesion,
  iniciarSesion,
  leerSesion,
  registrarUsuario,
  rutaPorRol,
} from './authService'

const usuarioAdmin = {
  id: '11111111-1111-4111-8111-111111111111',
  clienteId: null,
  nombre: 'Ana',
  correo: 'admin@sanmarcos.cl',
  rol: 'admin',
  activo: true,
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('authService', () => {
  it('inicia sesión, recupera el usuario guardado y registra un dueño', async () => {
    // Arrange: respuestas de la API de autenticación
    clienteAxios.post.mockResolvedValueOnce({
      data: {
        accessToken: 'token-de-prueba',
        expiresIn: 3600,
        usuario: usuarioAdmin,
      },
    })

    // Act: login, sesión local y registro
    const admin = await iniciarSesion('admin@sanmarcos.cl', 'clave-segura')
    const claveCorta = await iniciarSesion('admin@sanmarcos.cl', 'corta')
    const sesion = leerSesion()
    cerrarSesion()

    clienteAxios.post.mockResolvedValueOnce({
      data: {
        usuario: {
          id: '22222222-2222-4222-8222-222222222222',
          nombre: 'Nueva Dueña',
          correo: 'nueva@correo.cl',
          rol: 'cliente',
          activo: true,
        },
      },
    })
    const registro = await registrarUsuario({
      nombre: 'Nueva Dueña',
      correo: 'nueva@correo.cl',
      clave: 'clave-segura',
    })

    // Assert: contrato de sesión y rutas por rol
    expect(claveCorta.ok).toBe(false)
    expect(admin.ok).toBe(true)
    expect(admin.usuario.rol).toBe('admin')
    expect(sesion.correo).toBe('admin@sanmarcos.cl')
    expect(leerSesion()).toBeNull()
    expect(registro.ok).toBe(true)
    expect(registro.usuario.rol).toBe('cliente')
    expect(rutaPorRol('veterinario')).toBe('/veterinario')
    expect(rutaPorRol('cliente')).toBe('/dueno')
  })
})
