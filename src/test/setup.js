import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'

vi.mock('../api/clienteAxios', () => {
  const cliente = {
    get: vi.fn(async (url) => {
      if (url === '/auth/me') {
        const texto = localStorage.getItem('vet_sesion')
        if (!texto) {
          const error = new Error('sin sesion')
          error.response = { status: 401, data: { error: 'Debes iniciar sesión' } }
          throw error
        }
        return { data: { usuario: JSON.parse(texto).usuario } }
      }

      if (url === '/usuarios') {
        return { data: { usuarios: [] } }
      }

      if (url === '/usuarios/veterinarios') {
        return { data: { veterinarios: [] } }
      }

      if (url === '/usuarios/tecnicos') {
        return { data: { tecnicos: [] } }
      }

      if (typeof url === 'string' && url.startsWith('/usuarios/')) {
        const texto = localStorage.getItem('vet_sesion')
        if (!texto) {
          const error = new Error('sin sesion')
          error.response = { status: 401, data: { error: 'Debes iniciar sesión' } }
          throw error
        }
        return { data: { usuario: JSON.parse(texto).usuario } }
      }

      return { data: [] }
    }),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  }

  return { default: cliente }
})

/**
 * Vitest corre en jsdom (Node), no comparte localStorage con el navegador de desarrollo.
 * Limpiamos almacenamiento simulado en cada prueba para que overrides de cuentas demo
 * (por ejemplo desactivar camila@correo.cl) no queden entre archivos de test.
 */
beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

afterEach(async () => {
  localStorage.clear()
  sessionStorage.clear()
  const { default: clienteAxios } = await import('../api/clienteAxios')
  clienteAxios.get.mockClear()
  clienteAxios.post.mockReset()
  clienteAxios.put.mockReset()
  clienteAxios.patch.mockReset()
  clienteAxios.delete.mockReset()
})

// jsdom no implementa scrollTo, lo usamos al cambiar de ruta
window.scrollTo = () => {}

// react-bootstrap Offcanvas usa matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
})
