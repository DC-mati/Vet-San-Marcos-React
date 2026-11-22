import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useAuth } from './AuthContext'
import {
  actualizarMascota,
  crearMascota,
  desactivarMascota,
  listarMascotas,
} from '../services/mascotasService'

const MascotasContext = createContext(null)

export function MascotasProvider({ children }) {
  const { usuario } = useAuth()
  const [mascotas, setMascotas] = useState([])
  const [cargando, setCargando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const recargar = useCallback(async () => {
    if (!usuario) {
      setMascotas([])
      setErrorCarga('')
      return { ok: true, mascotas: [] }
    }

    // El servidor decide qué mascotas puede ver cada rol.
    setCargando(true)
    const resultado = await listarMascotas()
    setMascotas(resultado.mascotas || [])
    setErrorCarga(resultado.ok ? '' : (resultado.error || 'No se pudieron cargar las mascotas.'))
    setCargando(false)
    return resultado
  }, [usuario])

  useEffect(() => {
    if (usuario?.correo) {
      recargar(usuario.correo)
    } else {
      setMascotas([])
    }
  }, [usuario?.correo, usuario?.rol, recargar])

  const registrar = useCallback(async (datos) => {
    const resultado = await crearMascota(datos)
    if (resultado.ok) {
      await recargar(datos.tutorCorreo || usuario?.correo)
    }
    return resultado
  }, [recargar, usuario?.correo])

  const editar = useCallback(async (id, datos, correoTutor) => {
    const resultado = await actualizarMascota(id, datos)
    if (resultado.ok) {
      await recargar(correoTutor || usuario?.correo)
    }
    return resultado
  }, [recargar, usuario?.correo])

  const desactivar = useCallback(async (id, correoTutor) => {
    const resultado = await desactivarMascota(id)
    if (resultado.ok) {
      await recargar(correoTutor || usuario?.correo)
    }
    return resultado
  }, [recargar, usuario?.correo])

  const obtenerPorId = useCallback(
    (id) => mascotas.find((mascota) => mascota.id === id) || null,
    [mascotas],
  )

  const valor = useMemo(
    () => ({
      mascotas,
      cargando,
      errorCarga,
      recargar,
      registrar,
      editar,
      desactivar,
      obtenerPorId,
      delTutor: (correo) => mascotas.filter(
        (mascota) => (mascota.tutorCorreo || '').toLowerCase() === (correo || '').toLowerCase(),
      ),
    }),
    [mascotas, cargando, errorCarga, recargar, registrar, editar, desactivar, obtenerPorId],
  )

  return (
    <MascotasContext.Provider value={valor}>{children}</MascotasContext.Provider>
  )
}

export function useMascotas() {
  const ctx = useContext(MascotasContext)
  if (!ctx) {
    throw new Error('useMascotas debe usarse dentro de MascotasProvider')
  }
  return ctx
}
