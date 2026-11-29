import { useCallback, useEffect, useMemo, useState } from 'react'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Spinner from 'react-bootstrap/Spinner'
import ListGroup from 'react-bootstrap/ListGroup'

import TarjetaMetricaPanel from '../molecules/TarjetaMetricaPanel'
import SeccionVacunacionTecnico from './SeccionVacunacionTecnico'
import EtiquetaEstadoCita from '../atoms/EtiquetaEstadoCita'
import AgendaRecepcionCalendario, {
  ListaCitasRecepcionMovil,
} from './AgendaRecepcionCalendario'
import ModalDetalleCitaTecnico from './ModalDetalleCitaTecnico'
import { useCitas } from '../../context/CitasContext'
import { ESTADOS_CITA } from '../../utils/estadosCita'
import { fechaIsoHoy } from '../../utils/fechasCita'
import {
  agruparPorFecha,
  diasSemanaDesde,
  inicioSemanaDesde,
} from '../../utils/recepcionAgenda'
import {
  citasVacunacionOProcedimiento,
  filtrarAgendaTecnico,
  metricasTecnico,
} from '../../utils/tecnicoAgenda'
import {
  ETIQUETA_ESTADO_TAREA,
  actualizarEstadoTarea,
  listarTareasTecnico,
} from '../../services/tecnicoService'

const FILTROS = [
  { valor: 'todas', etiqueta: 'Todos' },
  { valor: ESTADOS_CITA.confirmada, etiqueta: 'Confirmadas' },
  { valor: ESTADOS_CITA.pendiente, etiqueta: 'Pendientes' },
]

export default function TecnicoContenido() {
  const { citas, cargando, errorCarga, recargar } = useCitas()
  const [tareas, setTareas] = useState([])
  const [cargandoTareas, setCargandoTareas] = useState(false)
  const [filtroEstado, setFiltroEstado] = useState('todas')
  const [modoVista, setModoVista] = useState('semana')
  const [fechaReferencia, setFechaReferencia] = useState(fechaIsoHoy())
  const [inicioSemana, setInicioSemana] = useState(() => inicioSemanaDesde(fechaIsoHoy()))
  const [citaActiva, setCitaActiva] = useState(null)
  const [mensaje, setMensaje] = useState('')

  const recargarTareas = useCallback(async () => {
    setCargandoTareas(true)
    const r = await listarTareasTecnico()
    setTareas(r.tareas || [])
    setCargandoTareas(false)
  }, [])

  useEffect(() => {
    recargarTareas()
  }, [recargarTareas])

  useEffect(() => {
    if (modoVista === 'semana') {
      setInicioSemana(inicioSemanaDesde(fechaReferencia))
    }
  }, [fechaReferencia, modoVista])

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        recargar()
        recargarTareas()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [recargar, recargarTareas])

  const diasSemana = useMemo(() => diasSemanaDesde(inicioSemana), [inicioSemana])
  const metricas = useMemo(() => metricasTecnico(citas, tareas), [citas, tareas])
  const vacunasProg = useMemo(() => citasVacunacionOProcedimiento(citas), [citas])

  const citasFiltradas = useMemo(() => {
    const filtros = { estado: filtroEstado }
    if (modoVista === 'dia') {
      filtros.fechaDia = fechaReferencia
    } else {
      filtros.diasSemana = diasSemana
    }
    return filtrarAgendaTecnico(citas, filtros)
  }, [citas, filtroEstado, modoVista, fechaReferencia, diasSemana])

  const citasPorDia = useMemo(() => agruparPorFecha(citasFiltradas), [citasFiltradas])

  const desplazarSemana = useCallback((dias) => {
    const d = new Date(`${inicioSemana}T12:00:00`)
    d.setDate(d.getDate() + dias)
    const mes = String(d.getMonth() + 1).padStart(2, '0')
    const dia = String(d.getDate()).padStart(2, '0')
    const nueva = `${d.getFullYear()}-${mes}-${dia}`
    setInicioSemana(nueva)
    setFechaReferencia(nueva)
  }, [inicioSemana])

  const cambiarEstadoTarea = async (id, estado) => {
    const r = await actualizarEstadoTarea(id, estado)
    setMensaje(r.ok ? 'Estado de tarea actualizado.' : r.error)
    if (r.ok) {
      await recargarTareas()
    }
  }

  const mensajeVacio =
    citas.length === 0
      ? 'No tienes citas asignadas. Recepción debe vincularte a una cita (migración 05 + asignación).'
      : 'Sin citas en este período.'

  const proxima = metricas.proxima

  return (
    <>
      {errorCarga && (
        <Alert variant="danger">
          {errorCarga}
          <Button variant="link" size="sm" onClick={recargar}>
            Reintentar
          </Button>
        </Alert>
      )}

      {(cargando || cargandoTareas) && (
        <p className="text-secondary">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando agenda autorizada…
        </p>
      )}

      {mensaje && (
        <Alert variant="info" dismissible onClose={() => setMensaje('')}>
          {mensaje}
        </Alert>
      )}

      <Row className="g-3 mb-4">
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Asignadas hoy" valor={metricas.hoy} />
        </Col>
        <Col xs={6} md>
          <TarjetaMetricaPanel
            titulo="Tareas pendientes"
            valor={metricas.procedimientosPendientes}
          />
        </Col>
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Tareas completadas" valor={metricas.tareasCompletadas} />
        </Col>
        <Col xs={12} md>
          <TarjetaMetricaPanel
            titulo="Próxima atención"
            valor={proxima ? 1 : 0}
            descripcion={
              proxima
                ? `${proxima.fecha} ${proxima.hora} — ${proxima.nombreMascota}`
                : 'Sin citas próximas asignadas'
            }
          />
        </Col>
      </Row>

      <SeccionVacunacionTecnico />

      {proxima && (
        <Card className="mb-4 border-primary border-2 shadow-sm">
          <Card.Body>
            <Card.Title as="h2" className="h6 text-primary">
              Próxima atención asignada
            </Card.Title>
            <p className="mb-2 fw-semibold">
              {proxima.hora} — {proxima.nombreMascota} · {proxima.servicio}
            </p>
            <EtiquetaEstadoCita estado={proxima.estado} tipo={proxima.tipo} />
            <Button
              className="mt-3 d-block"
              variant="outline-primary"
              size="lg"
              onClick={() => setCitaActiva(proxima)}
            >
              Ver detalle
            </Button>
          </Card.Body>
        </Card>
      )}

      <section className="mb-4" aria-label="Filtros agenda técnico">
        <Row className="g-3 align-items-end">
          <Col md={3}>
            <Form.Label className="small">Estado cita</Form.Label>
            <Form.Select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
              {FILTROS.map((f) => (
                <option key={f.valor} value={f.valor}>
                  {f.etiqueta}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Label className="small">Fecha</Form.Label>
            <Form.Control
              type="date"
              value={fechaReferencia}
              onChange={(e) => setFechaReferencia(e.target.value)}
            />
          </Col>
          <Col md={4}>
            <Form.Label className="small">Vista escritorio</Form.Label>
            <div className="btn-group w-100">
              <Button
                type="button"
                variant={modoVista === 'dia' ? 'primary' : 'outline-primary'}
                onClick={() => setModoVista('dia')}
              >
                Día
              </Button>
              <Button
                type="button"
                variant={modoVista === 'semana' ? 'primary' : 'outline-primary'}
                onClick={() => setModoVista('semana')}
              >
                Semana
              </Button>
            </div>
          </Col>
        </Row>
      </section>

      <h2 className="h5 mb-3">Mi agenda</h2>
      <ListaCitasRecepcionMovil
        citas={citasFiltradas}
        onAbrir={setCitaActiva}
        mensajeVacio={mensajeVacio}
      />
      <AgendaRecepcionCalendario
        modoVista={modoVista}
        diasSemana={diasSemana}
        citasPorDia={citasPorDia}
        fechaDia={fechaReferencia}
        onAbrir={setCitaActiva}
        onCambiarSemana={desplazarSemana}
        mensajeVacio={mensajeVacio}
      />

      <section className="my-4" aria-label="Tareas del técnico">
        <h2 className="h5 mb-3">Tareas del día</h2>
        {tareas.length === 0 ? (
          <p className="text-muted" role="status">
            No hay tareas asignadas. Recepción puede crearlas vinculadas a citas autorizadas.
          </p>
        ) : (
          <ListGroup className="mb-3">
            {tareas.map((t) => (
              <ListGroup.Item
                key={t.id}
                className="d-flex flex-wrap gap-2 justify-content-between align-items-center"
              >
                <div>
                  <strong>{t.titulo}</strong>
                  <div className="small text-muted">
                    {ETIQUETA_ESTADO_TAREA[t.estado] || t.estado} · {t.categoria}
                  </div>
                </div>
                {t.estado !== 'completada' && (
                  <div className="btn-group btn-group-sm">
                    {t.estado === 'pendiente' && (
                      <Button
                        type="button"
                        variant="outline-primary"
                        onClick={() => cambiarEstadoTarea(t.id, 'en_proceso')}
                      >
                        Iniciar
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="success"
                      onClick={() => cambiarEstadoTarea(t.id, 'completada')}
                    >
                      Completar
                    </Button>
                  </div>
                )}
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
      </section>

      <section className="mb-4" aria-label="Vacunas y procedimientos">
        <h2 className="h5 mb-3">Vacunas y procedimientos</h2>
        <Alert variant="info" className="small">
          Lista citas <strong>asignadas</strong> cuyo servicio sugiere vacunación o procedimiento.
          No equivale al historial clínico ni al inventario (Fase C / inventario RDS).
        </Alert>
        {vacunasProg.length === 0 ? (
          <p className="text-muted mb-0">Sin citas de este tipo en tu agenda actual.</p>
        ) : (
          vacunasProg.map((c) => (
            <button
              key={c.id}
              type="button"
              className="btn btn-light border w-100 text-start mb-2 py-3"
              onClick={() => setCitaActiva(c)}
            >
              {c.fecha} {c.hora} — {c.nombreMascota} · {c.servicio}
            </button>
          ))
        )}
      </section>

      <section aria-label="Inventario preparación">
        <h2 className="h5 mb-3">Insumos e inventario</h2>
        <Alert variant="secondary" className="small mb-0">
          El inventario en PostgreSQL aún no está activo en este entorno. No se muestran stocks ni
          alertas ficticias. La integración quedará para la fase de inventario.
        </Alert>
      </section>

      <ModalDetalleCitaTecnico
        cita={citaActiva}
        mostrar={Boolean(citaActiva)}
        onCerrar={() => setCitaActiva(null)}
      />
    </>
  )
}