import axios from 'axios'

import { mensajeDeError } from './erroresApi'
import { leerTokenVigente, limpiarSesion } from './sesion'

// En desarrollo, .env apunta al túnel SSH. En EC2 el build usa /api/v1.
const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

const clienteAxios = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

clienteAxios.interceptors.request.use((config) => {
  const token = leerTokenVigente()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

clienteAxios.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const estado = error?.response?.status
    const url = error?.config?.url || ''
    const esLogin = url.includes('/auth/login') || url.includes('/auth/registro')

    // Un 401 en una ruta privada cierra la sesión local. El login fallido no debe borrar otra sesión.
    if (estado === 401 && !esLogin && typeof window !== 'undefined') {
      limpiarSesion()
      window.dispatchEvent(new Event('vet-sesion-expirada'))
    }

    error.mensajeUsuario = mensajeDeError(error)
    return Promise.reject(error)
  },
)

export default clienteAxios
