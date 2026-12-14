import { useEffect, useState } from 'react'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'
import Alert from 'react-bootstrap/Alert'
import Spinner from 'react-bootstrap/Spinner'
import Button from 'react-bootstrap/Button'

import {
  alertasInventario,
  listarProductosInventario,
  listarLotesProducto,
  registrarSalidaInventario,
} from '../../services/inventarioApiService'

export default function SeccionInventarioTecnico() {
  const [productos, setProductos] = useState([])
  const [alertas, setAlertas] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [productoId, setProductoId] = useState('')
  const [lotes, setLotes] = useState([])
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    async function cargar() {
      setCargando(true)
      const [p, a] = await Promise.all([
        listarProductosInventario(),
        alertasInventario(),
      ])
      if (!p.ok) {
        setError(p.error)
      } else {
        setProductos(p.productos)
      }
      if (a.ok) setAlertas(a.alertas)
      setCargando(false)
    }
    cargar()
  }, [])

  useEffect(() => {
    async function cargarLotes() {
      if (!productoId) {
        setLotes([])
        return
      }
      const r = await listarLotesProducto(productoId, true)
      if (r.ok) setLotes(r.lotes)
    }
    cargarLotes()
  }, [productoId])

  async function registrarConsumo(e) {
    e.preventDefault()
    const loteId = e.target.loteId.value
    const motivo = e.target.motivo.value
    const r = await registrarSalidaInventario({
      loteId,
      cantidad: 1,
      motivo: motivo || 'Consumo clínico autorizado',
    })
    if (!r.ok) {
      setError(r.error)
      return
    }
    setMensaje('Consumo registrado.')
    setError('')
  }

  if (cargando) {
    return (
      <Card className="mb-3">
        <Card.Body className="d-flex align-items-center gap-2">
          <Spinner animation="border" size="sm" />
          Cargando inventario…
        </Card.Body>
      </Card>
    )
  }

  return (
    <Card className="mb-3">
      <Card.Header as="h2" className="h6 mb-0">Inventario clínico</Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        {mensaje && <Alert variant="success">{mensaje}</Alert>}

        <p className="small text-muted">
          Consulta de existencias y consumo autorizado. No incluye ajustes ni precios.
        </p>

        {alertas && (
          <ul className="small">
            <li>Stock bajo: {alertas.stockBajo?.length ?? 0}</li>
            <li>Lotes por vencer: {alertas.porVencer?.length ?? 0}</li>
            <li>Lotes vencidos con stock: {alertas.vencidos?.length ?? 0}</li>
          </ul>
        )}

        <Form onSubmit={registrarConsumo} className="mt-3">
          <Form.Group className="mb-2">
            <Form.Label>Producto</Form.Label>
            <Form.Select
              value={productoId}
              onChange={(ev) => setProductoId(ev.target.value)}
              aria-label="Producto"
            >
              <option value="">Seleccione</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.codigo} — {p.nombre} (stock {p.stockTotal})
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Lote disponible (FEFO sugerido en listado)</Form.Label>
            <Form.Select name="loteId" required aria-label="Lote" disabled={!productoId}>
              <option value="">Seleccione lote</option>
              {lotes.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.codigoLote} · vence {l.fechaVencimiento || 's/f'} · {l.cantidadDisponible} u.
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Motivo</Form.Label>
            <Form.Control name="motivo" required minLength={3} />
          </Form.Group>
          <Button type="submit" disabled={!productoId}>
            Registrar consumo
          </Button>
        </Form>
      </Card.Body>
    </Card>
  )
}