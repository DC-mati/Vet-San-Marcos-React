import { useMemo, useState } from 'react'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Card from 'react-bootstrap/Card'
import Table from 'react-bootstrap/Table'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import Alert from 'react-bootstrap/Alert'
import Spinner from 'react-bootstrap/Spinner'

import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import { enlacesAdmin } from '../constants/navegacionPaneles'
import { useInventario } from '../context/InventarioContext'
import { listarLotesProducto } from '../services/inventarioApiService'
import { formatoPrecio } from '../utils/formatoPrecio'
import { useTituloPagina } from '../hooks/useTitulodePagina'

function TarjetaResumen({ titulo, valor, variante = 'primary' }) {
  return (
    <Col xs={12} sm={6} lg={3}>
      <Card className={`border-${variante} h-100`}>
        <Card.Body>
          <Card.Subtitle className="text-muted small">{titulo}</Card.Subtitle>
          <Card.Title className="display-6">{valor}</Card.Title>
        </Card.Body>
      </Card>
    </Col>
  )
}

export default function AdminInventarioPage() {
  useTituloPagina('Inventario')
  const {
    productos,
    resumen,
    alertas,
    movimientos,
    cargando,
    errorCarga,
    usarApi,
    recargar,
    buscar,
    categorias,
    stockBajo,
    registrarEntrada,
    registrarSalida,
    registrarAjuste,
  } = useInventario()

  const [termino, setTermino] = useState('')
  const [categoria, setCategoria] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [lotes, setLotes] = useState([])
  const [form, setForm] = useState({})

  const lista = useMemo(() => {
    let base = termino ? buscar(termino) : productos
    if (categoria) {
      base = base.filter((p) => p.categoria === categoria)
    }
    return base
  }, [termino, categoria, buscar, productos])

  const bajos = stockBajo()

  async function abrirModal(tipo, producto = null) {
    setError('')
    setForm(producto ? {
      productoId: producto.id,
      codigo: producto.codigo,
      nombre: producto.nombre,
    } : {})
  setLotes([])
    if (producto?.id) {
      const r = await listarLotesProducto(producto.id, true)
      if (r.ok) setLotes(r.lotes)
    }
    setModal(tipo)
  }

  async function enviarEntrada(e) {
    e.preventDefault()
    const r = await registrarEntrada({
      productoId: form.productoId,
      codigoLote: form.codigoLote,
      fechaVencimiento: form.fechaVencimiento || null,
      cantidad: Number(form.cantidad),
      motivo: form.motivo,
    })
    if (!r.ok) {
      setError(r.error)
      return
    }
    setMensaje('Entrada registrada.')
    setModal(null)
    await recargar()
  }

  async function enviarSalida(e) {
    e.preventDefault()
    const r = await registrarSalida({
      loteId: form.loteId,
      cantidad: Number(form.cantidad || 1),
      motivo: form.motivo,
    })
    if (!r.ok) {
      setError(r.error)
      return
    }
    setMensaje('Salida registrada.')
    setModal(null)
    await recargar()
  }

  async function enviarAjuste(e) {
    e.preventDefault()
    const r = await registrarAjuste({
      loteId: form.loteId,
      cantidadNueva: Number(form.cantidadNueva),
      motivo: form.motivo,
    })
    if (!r.ok) {
      setError(r.error)
      return
    }
    setMensaje('Ajuste registrado.')
    setModal(null)
    await recargar()
  }

  return (
    <PlantillaAdmin
      titulo="Inventario"
      descripcion="Stock, lotes y movimientos en PostgreSQL."
      enlaces={enlacesAdmin}
    >
      {!usarApi && (
        <Alert variant="warning">
          Active sesión de personal y `VITE_INVENTARIO_PG=true` para datos reales.
        </Alert>
      )}

      {errorCarga && <Alert variant="danger">{errorCarga}</Alert>}
      {mensaje && (
        <Alert variant="success" dismissible onClose={() => setMensaje('')}>
          {mensaje}
        </Alert>
      )}

      {cargando && (
        <div className="d-flex align-items-center gap-2 mb-3" aria-live="polite">
          <Spinner animation="border" size="sm" />
          <span>Cargando inventario…</span>
        </div>
      )}

      <Row className="g-3 mb-4">
        <TarjetaResumen titulo="Productos activos" valor={resumen?.totalProductos ?? productos.length} />
        <TarjetaResumen titulo="Stock bajo" valor={resumen?.stockBajo ?? bajos.length} variante="warning" />
        <TarjetaResumen titulo="Agotados" valor={resumen?.agotados ?? 0} variante="danger" />
        <TarjetaResumen titulo="Por vencer" valor={resumen?.porVencer ?? alertas?.porVencer?.length ?? 0} variante="info" />
      </Row>

      <div className="row g-3 mb-3">
        <Form.Group className="col-md-6">
          <Form.Label>Buscar</Form.Label>
          <Form.Control
            value={termino}
            onChange={(e) => setTermino(e.target.value)}
            placeholder="Nombre o código"
            aria-label="Buscar producto"
          />
        </Form.Group>
        <Form.Group className="col-md-4">
          <Form.Label>Categoría</Form.Label>
          <Form.Select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            aria-label="Filtrar categoría"
          >
            <option value="">Todas</option>
            {categorias().map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Form.Select>
        </Form.Group>
        <div className="col-md-2 d-flex align-items-end">
          <Button type="button" variant="outline-primary" className="w-100" onClick={() => recargar()}>
            Actualizar
          </Button>
        </div>
      </div>

      <div className="d-md-none">
        {lista.map((p) => (
          <Card key={p.id || p.codigo} className="mb-2">
            <Card.Body>
              <Card.Title className="h6">{p.nombre}</Card.Title>
              <Card.Text className="small mb-1">
                <strong>{p.codigo}</strong> · {p.categoria}
              </Card.Text>
              <Card.Text>
                Stock: <strong>{p.stock}</strong> · {formatoPrecio(p.precio)}
              </Card.Text>
              <div className="d-flex flex-wrap gap-2">
                <Button size="sm" onClick={() => abrirModal('entrada', p)}>Entrada</Button>
                <Button size="sm" variant="secondary" onClick={() => abrirModal('salida', p)}>Salida</Button>
                <Button size="sm" variant="outline-secondary" onClick={() => abrirModal('ajuste', p)}>Ajuste</Button>
              </div>
            </Card.Body>
          </Card>
        ))}
      </div>

      <div className="table-responsive d-none d-md-block">
        <Table striped hover>
          <thead>
            <tr>
              <th scope="col">Código</th>
              <th scope="col">Nombre</th>
              <th scope="col">Categoría</th>
              <th scope="col">Stock</th>
              <th scope="col">Mín.</th>
              <th scope="col">Precio ref.</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id || p.codigo}>
                <td>{p.codigo}</td>
                <td>{p.nombre}</td>
                <td>{p.categoria}</td>
                <td>{p.stock}</td>
                <td>{p.stockMinimo ?? '—'}</td>
                <td>{formatoPrecio(p.precio)}</td>
                <td className="text-nowrap">
                  <Button size="sm" className="me-1" onClick={() => abrirModal('entrada', p)}>Entrada</Button>
                  <Button size="sm" variant="secondary" className="me-1" onClick={() => abrirModal('salida', p)}>Salida</Button>
                  <Button size="sm" variant="outline-secondary" onClick={() => abrirModal('ajuste', p)}>Ajuste</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <h2 className="h5 mt-4">Últimos movimientos</h2>
      <ul className="list-unstyled small">
        {(movimientos || []).slice(0, 10).map((m) => (
          <li key={m.id} className="mb-1">
            <strong>{m.tipo}</strong> — {m.productoNombre} ({m.cantidad}) · {m.usuarioNombre}
          </li>
        ))}
      </ul>

      <Modal show={modal === 'entrada'} onHide={() => setModal(null)} centered>
        <Form onSubmit={enviarEntrada}>
          <Modal.Header closeButton>
            <Modal.Title>Registrar entrada — {form.nombre}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form.Group className="mb-2">
              <Form.Label>Código de lote</Form.Label>
              <Form.Control required value={form.codigoLote || ''} onChange={(e) => setForm({ ...form, codigoLote: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Vencimiento</Form.Label>
              <Form.Control type="date" value={form.fechaVencimiento || ''} onChange={(e) => setForm({ ...form, fechaVencimiento: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Cantidad</Form.Label>
              <Form.Control type="number" min={1} required value={form.cantidad || ''} onChange={(e) => setForm({ ...form, cantidad: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Motivo</Form.Label>
              <Form.Control value={form.motivo || ''} onChange={(e) => setForm({ ...form, motivo: e.target.value })} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button type="submit" variant="primary">Confirmar entrada</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={modal === 'salida'} onHide={() => setModal(null)} centered>
        <Form onSubmit={enviarSalida}>
          <Modal.Header closeButton>
            <Modal.Title>Registrar salida — {form.nombre}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form.Group className="mb-2">
              <Form.Label>Lote</Form.Label>
              <Form.Select required value={form.loteId || ''} onChange={(e) => setForm({ ...form, loteId: e.target.value })}>
                <option value="">Seleccione</option>
                {lotes.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.codigoLote} (disp. {l.cantidadDisponible})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Cantidad</Form.Label>
              <Form.Control type="number" min={1} value={form.cantidad || 1} onChange={(e) => setForm({ ...form, cantidad: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Motivo</Form.Label>
              <Form.Control required value={form.motivo || ''} onChange={(e) => setForm({ ...form, motivo: e.target.value })} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button type="submit" variant="primary">Confirmar salida</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={modal === 'ajuste'} onHide={() => setModal(null)} centered>
        <Form onSubmit={enviarAjuste}>
          <Modal.Header closeButton>
            <Modal.Title>Ajuste de inventario — {form.nombre}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form.Group className="mb-2">
              <Form.Label>Lote</Form.Label>
              <Form.Select required value={form.loteId || ''} onChange={(e) => setForm({ ...form, loteId: e.target.value })}>
                <option value="">Seleccione</option>
                {lotes.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.codigoLote} (disp. {l.cantidadDisponible})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Cantidad nueva</Form.Label>
              <Form.Control type="number" min={0} required value={form.cantidadNueva ?? ''} onChange={(e) => setForm({ ...form, cantidadNueva: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Motivo obligatorio</Form.Label>
              <Form.Control required minLength={3} value={form.motivo || ''} onChange={(e) => setForm({ ...form, motivo: e.target.value })} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button type="submit" variant="warning">Registrar ajuste</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </PlantillaAdmin>
  )
}