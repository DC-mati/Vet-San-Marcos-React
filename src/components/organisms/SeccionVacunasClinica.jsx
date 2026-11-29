import { useCallback, useEffect, useMemo, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'

import {
  etiquetaEstadoProxima,
  listarVacunasMascota,
  registrarVacuna,
} from '../../services/vacunacionService'

function formatearFecha(iso) {
  if (!iso) {
    return '—'
  }
  try {
    return new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

const FORM_INICIAL = {
  nombreVacuna: '',
  fechaAplicacion: '',
  lote: '',
  proximaDosis: '',
  observaciones: '',
}

export default function SeccionVacunasClinica({
  mascotaId,
  citaId,
  veterinarioId,
  puedeRegistrar = true,
  exigeProfesional = false,
}) {
  const [historial, setHistorial] = useState([])
  const [proximas, setProximas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [tipoMensaje, setTipoMensaje] = useState('info')
  const [formulario, setFormulario] = useState(FORM_INICIAL)

  const recargar = useCallback(async () => {
    setCargando(true)
    const r = await listarVacunasMascota(mascotaId)
    setCargando(false)
    if (r.ok) {
      setHistorial(r.historial)
      setProximas(r.proximasRegistradas)
    } else {
      setMensaje(r.error || 'No se pudo cargar vacunas.')
      setTipoMensaje('danger')
    }
  }, [mascotaId])

  useEffect(() => {
    recargar()
  }, [recargar])

  const vencidas = useMemo(
    () => proximas.filter((v) => v.estadoProxima === 'vencida'),
    [proximas],
  )
  const programadas = useMemo(
    () => proximas.filter((v) => v.estadoProxima === 'proxima'),
    [proximas],
  )

  const enviar = async (e) => {
    e.preventDefault()
    if (!puedeRegistrar) {
      return
    }
    setGuardando(true)
    const cuerpo = {
      ...formulario,
      citaId: citaId || undefined,
      profesionalId: exigeProfesional ? veterinarioId : undefined,
    }
    const r = await registrarVacuna(mascotaId, cuerpo)
    setGuardando(false)
    setMensaje(r.ok ? 'Vacuna registrada.' : r.error)
    setTipoMensaje(r.ok ? 'success' : 'danger')
    if (r.ok) {
      setFormulario(FORM_INICIAL)
      recargar()
    }
  }

  return (
    <section aria-labelledby="titulo-vacunas">
      <h2 id="titulo-vacunas" className="h5 mb-3">
        Vacunación
      </h2>

      {mensaje ? (
        <Alert variant={tipoMensaje} className="py-2">
          {mensaje}
        </Alert>
      ) : null}

      {cargando ? (
        <div className="text-center py-4" role="status" aria-live="polite">
          <Spinner animation="border" size="sm" aria-hidden="true" />
          <span className="visually-hidden">Cargando vacunas</span>
        </div>
      ) : null}

      <Card className="mb-3 border-0 shadow-sm">
        <Card.Body>
          <Card.Title as="h3" className="h6">
            Próximas vacunas registradas
          </Card.Title>
          <Row className="g-2 mb-2">
            <Col md={4}>
              <Badge bg="danger" className="me-1" aria-label="Vencidas">
                Vencidas: {vencidas.length}
              </Badge>
            </Col>
            <Col md={4}>
              <Badge bg="warning" text="dark" className="me-1">
                Próximas: {programadas.length}
              </Badge>
            </Col>
            <Col md={4}>
              <Badge bg="secondary">
                Sin fecha: {proximas.filter((p) => p.estadoProxima === 'sin_fecha').length}
              </Badge>
            </Col>
          </Row>
          <p className="small text-secondary mb-0">
            Fechas indicadas por el equipo clínico. El sistema no calcula esquemas automáticos.
          </p>
        </Card.Body>
      </Card>

      {puedeRegistrar ? (
        <Card className="mb-4 border-0 shadow-sm">
          <Card.Body>
            <Card.Title as="h3" className="h6 mb-3">
              Registrar vacuna
            </Card.Title>
            <Form onSubmit={enviar} aria-label="Formulario de vacunación">
              <Row className="g-2">
                <Col md={6}>
                  <Form.Group className="mb-2" controlId="vacuna-nombre">
                    <Form.Label>Vacuna aplicada</Form.Label>
                    <Form.Control
                      required
                      maxLength={200}
                      value={formulario.nombreVacuna}
                      onChange={(e) => setFormulario((f) => ({ ...f, nombreVacuna: e.target.value }))}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2" controlId="vacuna-fecha">
                    <Form.Label>Fecha de aplicación</Form.Label>
                    <Form.Control
                      required
                      type="date"
                      value={formulario.fechaAplicacion}
                      onChange={(e) => setFormulario((f) => ({ ...f, fechaAplicacion: e.target.value }))}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-2" controlId="vacuna-lote">
                    <Form.Label>Lote (opcional)</Form.Label>
                    <Form.Control
                      maxLength={120}
                      value={formulario.lote}
                      onChange={(e) => setFormulario((f) => ({ ...f, lote: e.target.value }))}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-2" controlId="vacuna-proxima">
                    <Form.Label>Próxima dosis (opcional)</Form.Label>
                    <Form.Control
                      type="date"
                      value={formulario.proximaDosis}
                      onChange={(e) => setFormulario((f) => ({ ...f, proximaDosis: e.target.value }))}
                    />
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <Form.Group className="mb-2" controlId="vacuna-obs">
                    <Form.Label>Observaciones</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={formulario.observaciones}
                      onChange={(e) => setFormulario((f) => ({ ...f, observaciones: e.target.value }))}
                    />
                  </Form.Group>
                </Col>
              </Row>
              {exigeProfesional && veterinarioId ? (
                <p className="small text-secondary">
                  Profesional responsable: veterinario de la cita asignada.
                </p>
              ) : null}
              <Button type="submit" disabled={guardando} variant="primary">
                {guardando ? 'Guardando…' : 'Guardar vacuna'}
              </Button>
            </Form>
          </Card.Body>
        </Card>
      ) : null}

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <Card.Title as="h3" className="h6">
            Historial cronológico
          </Card.Title>
          {historial.length === 0 ? (
            <p className="text-secondary mb-0">Aún no hay vacunas registradas.</p>
          ) : (
            <ul className="list-unstyled mb-0">
              {historial.map((v) => {
                const est = etiquetaEstadoProxima(v.estadoProxima)
                return (
                  <li key={v.id} className="border-bottom py-3">
                    <div className="d-flex flex-wrap justify-content-between gap-2">
                      <strong>{v.nombreVacuna}</strong>
                      <Badge bg={est.variante}>{est.texto}</Badge>
                    </div>
                    <p className="mb-1 small">
                      Aplicación: {formatearFecha(v.fechaAplicacion)}
                      {' · '}
                      Profesional: {v.profesionalNombre || '—'}
                    </p>
                    {v.lote ? (
                      <p className="mb-1 small text-secondary">Lote: {v.lote}</p>
                    ) : null}
                    {v.proximaDosis ? (
                      <p className="mb-1 small">
                        Próxima dosis: {formatearFecha(v.proximaDosis)}
                      </p>
                    ) : null}
                    {v.observaciones ? (
                      <p className="mb-0 small">{v.observaciones}</p>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </Card.Body>
      </Card>
    </section>
  )
}