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
  actualizarServicio,
  buscarEnLista,
  categoriasDe,
  crearServicio,
  eliminarServicio,
  filtrarPorCategoria,
  listarServicios,
} from '../services/serviciosService'

const ServiciosContext = createContext(null)

export function ServiciosProvider({ children }) {
  const { usuario } = useAuth()
  const [servicios, setServicios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')

  const recargar = useCallback(async () => {
    setCargando(true)
    const resultado = await listarServicios()
    setServicios(resultado.servicios || [])
    setErrorCarga(resultado.ok ? '' : resultado.error)
    setCargando(false)
    return resultado
  }, [])

  useEffect(() => {
    recargar()
  }, [recargar, usuario?.id, usuario?.rol])

  const agregar = useCallback(async (datos) => {
    const resultado = await crearServicio(datos)
    if (resultado.ok) {
      await recargar()
    }
    return resultado
  }, [recargar])

  const editar = useCallback(async (codigo, datos) => {
    const resultado = await actualizarServicio(codigo, datos)
    if (resultado.ok) {
      await recargar()
    }
    return resultado
  }, [recargar])

  const eliminar = useCallback(async (codigo) => {
    const resultado = await eliminarServicio(codigo)
    if (resultado.ok) {
      await recargar()
    }
    return resultado
  }, [recargar])

  const buscar = useCallback(
    (termino) => buscarEnLista(servicios, termino),
    [servicios],
  )

  const filtrarCategoria = useCallback(
    (categoria) => filtrarPorCategoria(servicios, categoria),
    [servicios],
  )

  const obtenerPorCodigo = useCallback(
    (codigo) => servicios.find((servicio) => servicio.codigo === codigo || servicio.id === codigo) || null,
    [servicios],
  )

  const valor = useMemo(
    () => ({
      servicios,
      categorias: categoriasDe(servicios),
      cargando,
      errorCarga,
      recargar,
      agregar,
      editar,
      eliminar,
      buscar,
      filtrarCategoria,
      obtenerPorCodigo,
    }),
    [
      servicios,
      cargando,
      errorCarga,
      recargar,
      agregar,
      editar,
      eliminar,
      buscar,
      filtrarCategoria,
      obtenerPorCodigo,
    ],
  )

  return (
    <ServiciosContext.Provider value={valor}>
      {children}
    </ServiciosContext.Provider>
  )
}

export function useServicios() {
  const ctx = useContext(ServiciosContext)
  if (!ctx) {
    throw new Error('useServicios debe usarse dentro de ServiciosProvider')
  }
  return ctx
}
