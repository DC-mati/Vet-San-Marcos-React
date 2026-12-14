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
  INVENTARIO_PG,
  alertasInventario,
  listarMovimientos,
  listarProductosInventario,
  obtenerResumenInventario,
  registrarAjusteInventario,
  registrarEntradaInventario,
  registrarSalidaInventario,
} from '../services/inventarioApiService'
import {
  buscarInventario,
  filtrarInventarioPorCategoria,
  obtenerCategoriasInventario,
  obtenerInventario,
  productosConStockBajo,
} from '../services/inventarioService'

const InventarioContext = createContext(null)

function productoDesdeApi(p) {
  return {
    id: p.id,
    codigo: p.codigo,
    nombre: p.nombre,
    categoria: p.categoria,
    presentacion: p.presentacion,
    especie: p.especie,
    stock: Number(p.stockTotal ?? 0),
    stockMinimo: Number(p.stockMinimo ?? 0),
    precio: Number(p.precioReferencia ?? 0),
    activo: p.activo !== false,
    origen: 'api',
  }
}

export function InventarioProvider({ children }) {
  const { usuario } = useAuth()
  const usarApi = INVENTARIO_PG && Boolean(usuario)

  const [productos, setProductos] = useState(() => (usarApi ? [] : obtenerInventario()))
  const [resumen, setResumen] = useState(null)
  const [alertas, setAlertas] = useState(null)
  const [movimientos, setMovimientos] = useState([])
  const [cargando, setCargando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const recargar = useCallback(async () => {
    if (!usarApi) {
      setProductos(obtenerInventario())
      return { ok: true }
    }
    setCargando(true)
    setErrorCarga('')
    const [prod, res, al, mov] = await Promise.all([
      listarProductosInventario(),
      obtenerResumenInventario(),
      alertasInventario(),
      listarMovimientos({ limite: 30 }),
    ])
    if (!prod.ok) {
      setErrorCarga(prod.error || 'No se pudo cargar inventario')
      setCargando(false)
      return prod
    }
    setProductos(prod.productos.map(productoDesdeApi))
    if (res.ok) setResumen(res.resumen)
    if (al.ok) setAlertas(al.alertas)
    if (mov.ok) setMovimientos(mov.movimientos)
    setCargando(false)
    return { ok: true }
  }, [usarApi])

  useEffect(() => {
    if (usarApi && usuario) {
      recargar()
    }
  }, [usarApi, usuario, recargar])

  const editar = useCallback(
    async () => ({
      ok: false,
      error: 'Edición local deshabilitada. Use entradas, salidas o ajustes en PostgreSQL.',
    }),
    [],
  )

  const buscar = useCallback(
    (termino) => buscarInventario(termino, productos),
    [productos],
  )

  const filtrarCategoria = useCallback(
    (categoria) => filtrarInventarioPorCategoria(categoria, productos),
    [productos],
  )

  const categorias = useCallback(
    () => obtenerCategoriasInventario(productos),
    [productos],
  )

  const stockBajo = useCallback(() => {
    if (usarApi && alertas?.stockBajo) {
      return alertas.stockBajo.map((item) => ({
        codigo: item.codigo,
        nombre: item.nombre,
        stock: Number(item.stock_total ?? 0),
        stockMinimo: Number(item.stock_minimo ?? 0),
      }))
    }
    return productosConStockBajo(10, productos)
  }, [usarApi, alertas, productos])

  const valor = useMemo(
    () => ({
      productos,
      resumen,
      alertas,
      movimientos,
      cargando,
      errorCarga,
      usarApi,
      recargar,
      editar,
      buscar,
      filtrarCategoria,
      categorias,
      stockBajo,
      registrarEntrada: registrarEntradaInventario,
      registrarSalida: registrarSalidaInventario,
      registrarAjuste: registrarAjusteInventario,
    }),
    [productos, resumen, alertas, movimientos, cargando, errorCarga, usarApi, recargar, editar, buscar, filtrarCategoria, categorias, stockBajo],
  )

  return (
    <InventarioContext.Provider value={valor}>
      {children}
    </InventarioContext.Provider>
  )
}

export function useInventario() {
  const ctx = useContext(InventarioContext)
  if (!ctx) {
    throw new Error('useInventario debe usarse dentro de InventarioProvider')
  }
  return ctx
}