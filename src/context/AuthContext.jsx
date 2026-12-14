import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { guardarSesion, leerSesionCompleta } from '../api/sesion'
import {
  cerrarSesion as cerrarSesionService,
  iniciarSesion,
  leerSesion,
  recuperarSesion,
  registrarUsuario,
  rutaPorRol,
} from '../services/authService'
import { actualizarPerfilPropio } from '../services/usuariosService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Al recargar, leemos la sesión guardada y luego la confirmamos con la API.
  const [usuario, setUsuario] = useState(() => leerSesion())

  useEffect(() => {
    let vigente = true

    recuperarSesion().then((usuarioActual) => {
      if (vigente) {
        setUsuario(usuarioActual)
      }
    })

    const alExpirar = () => setUsuario(null)
    window.addEventListener('vet-sesion-expirada', alExpirar)

    return () => {
      vigente = false
      window.removeEventListener('vet-sesion-expirada', alExpirar)
    }
  }, [])

  const login = useCallback(async (correo, clave) => {
    const resultado = await iniciarSesion(correo, clave)
    if (resultado.ok) {
      setUsuario(resultado.usuario)
    }
    return resultado
  }, [])

  const registro = useCallback(async (datos) => {
    return registrarUsuario(datos)
  }, [])

  /** Crea la cuenta de dueño e inicia sesión para continuar el flujo de citas. */
  const registroYLogin = useCallback(async (datos) => {
    const registroResultado = await registrarUsuario(datos)
    if (!registroResultado.ok) {
      return registroResultado
    }

    const loginResultado = await iniciarSesion(datos.correo, datos.clave)
    if (!loginResultado.ok) {
      return loginResultado
    }

    setUsuario(loginResultado.usuario)
    return loginResultado
  }, [])

  const logout = useCallback(() => {
    cerrarSesionService()
    setUsuario(null)
  }, [])

  const actualizarPerfil = useCallback(async ({ nombre, correo }) => {
    if (!usuario?.id) {
      return { ok: false, error: 'No hay una sesión activa.' }
    }

    const resultado = await actualizarPerfilPropio(usuario.id, { nombre, correo })
    if (!resultado.ok) {
      return resultado
    }

    const guardada = leerSesionCompleta()
    if (guardada?.accessToken) {
      guardarSesion({
        accessToken: guardada.accessToken,
        expiraEn: guardada.expiraEn,
        usuario: resultado.usuario,
      })
    }

    setUsuario(resultado.usuario)
    return resultado
  }, [usuario])

  const valor = useMemo(
    () => ({
      usuario,
      estaAutenticado: Boolean(usuario),
      login,
      registro,
      registroYLogin,
      logout,
      actualizarPerfil,
      rutaPorRol,
    }),
    [usuario, login, registro, registroYLogin, logout, actualizarPerfil],
  )

  return (
    <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return ctx
}
