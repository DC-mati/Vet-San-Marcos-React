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
  cambiarEstadoCita,
  cancelarCita,
  crearCita,
  listarCitas,
  reagendarCita,
} from '../services/citasService'

const CitasContext = createContext(null)

export function CitasProvider({ children }) {
  const { usuario } = useAuth()
  const [citas, setCitas] = useState([])
  const [cargando, setCargando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const recargar = useCallback(async () => {
    if (!usuario) {
      setCitas([])
      setErrorCarga('')
      return { ok: true, citas: [] }
    }

    setCargando(true)
    const resultado = await listarCitas()
    setCitas(resultado.citas || [])
    setErrorCarga(resultado.ok ? '' : (resultado.error || 'No se pudieron cargar las citas.'))
    setCargando(false)
    return resultado
  }, [usuario])

  useEffect(() => {
    recargar()
  }, [recargar])

  const solicitar = useCallback(async (datos) => {
    const resultado = await crearCita(datos)
    if (resultado.ok) {
      await recargar()
    }
    return resultado
  }, [recargar])

  const cambiarEstado = useCallback(async (id, estado, extras) => {
    const resultado = await cambiarEstadoCita(id, estado, extras)
    if (resultado.ok) {
      await recargar()
    }
    return resultado
  }, [recargar])

  const proponerHorario = useCallback(async () => {
    return {
      ok: false,
      error: 'La API no guarda propuestas de horario. Confirma la cita con un veterinario o cancélala.',
    }
  }, [])

  const eliminar = useCallback(async (id) => {
    const resultado = await cancelarCita(id)
    if (resultado.ok) {
      await recargar()
    }
    return resultado
  }, [recargar])

  const reagendar = useCallback(async (id, datos) => {
    const resultado = await reagendarCita(id, datos)
    if (resultado.ok) {
      await recargar()
    }
    return resultado
  }, [recargar])

  const obtenerPorId = useCallback(
    (id) => citas.find((cita) => cita.id === id) || null,
    [citas],
  )

  const porCorreo = useCallback(
    (correo) => citas.filter(
      (cita) => (cita.correoDueno || cita.tutorCorreo || '').toLowerCase()
        === (correo || '').trim().toLowerCase(),
    ),
    [citas],
  )

  const valor = useMemo(
    () => ({
      citas,
      cargando,
      errorCarga,
      recargar,
      solicitar,
      cambiarEstado,
      proponerHorario,
      eliminar,
      reagendar,
      obtenerPorId,
      porCorreo,
    }),
    [citas, cargando, errorCarga, recargar, solicitar, cambiarEstado, proponerHorario, eliminar, reagendar, obtenerPorId, porCorreo],
  )

  return (
    <CitasContext.Provider value={valor}>{children}</CitasContext.Provider>
  )
}

export function useCitas() {
  const ctx = useContext(CitasContext)
  if (!ctx) {
    throw new Error('useCitas debe usarse dentro de CitasProvider')
  }
  return ctx
}
