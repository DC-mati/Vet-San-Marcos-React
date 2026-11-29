import { useCallback, useEffect, useMemo, useState } from 'react'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Spinner from 'react-bootstrap/Spinner'

import TarjetaMetricaPanel from '../molecules/TarjetaMetricaPanel'
import EtiquetaEstadoCita from '../atoms/EtiquetaEstadoCita'
import AgendaRecepcionCalendario, {
  ListaCitasRecepcionMovil,
} from './AgendaRecepcionCalendario'
import ModalDetalleCitaVeterinario from './ModalDetalleCitaVeterinario'
import PanelProximasVacunasVeterinario from './PanelProximasVacunasVeterinario'
import { useCitas } from '../../context/CitasContext'
import { useAuth } from '../../context/AuthContext'
import { useServicios } from '../../context/ServiciosContext'
import { ESTADOS_CITA } from '../../utils/estadosCita'
import { fechaIsoHoy } from '../../utils/fechasCita'
import {
  agruparPorFecha,
  diasSemanaDesde,
  inicioSemanaDesde,
} from '../../utils/recepcionAgenda'
import {
  citasHoyOrdenadas,
  filtrarAgendaVeterinario,
  metricasVeterinario,
  proximaAtencionVeterinario,
} from '../../utils/veterinarioAgenda'

const FILTROS_ESTADO = [
  { valor: 'todas', etiqueta: 'Todos' },
  { valor: ESTADOS_CITA.confirmada, etiqueta: 'Confirmadas' },
  { valor: ESTADOS_CITA.pendiente, etiqueta: 'Pendientes' },
  { valor: ESTADOS_CITA.realizada, etiqueta: 'Atendidas' },
  { valor: ESTADOS_CITA.cancelada, etiqueta: 'Canceladas' },
]

export default function VeterinarioContenido() {
  const { usuario } = useAuth()
  const { citas, cargando, errorCarga, cambiarEstado, recargar } = useCitas()
  const { servicios } = useServicios()

  const [filtroEstado, setFiltroEstado] = useState('todas')
  const [filtroServicio, setFiltroServicio] = useState('')
  const [modoVista, setModoVista] = useState('semana')
  const [fechaReferencia, setFechaReferencia] = useState(fechaIsoHoy())
  const [inicioSemana, setInicioSemana] = useState(() => inicioSemanaDesde(fechaIsoHoy()))
  const [citaActiva, setCitaActiva] = useState(null)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    if (modoVista === 'semana') {
      setInicioSemana(inicioSemanaDesde(fechaReferencia))
    }
  }, [fechaReferencia, modoVista])

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        recargar()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [recargar])

  const diasSemana = useMemo(() => diasSemanaDesde(inicioSemana), [inicioSemana])
  const metricas = useMemo(() => metricasVeterinario(citas), [citas])
  const proxima = useMemo(() => proximaAtencionVeterinario(citas), [citas])
  const agendaHoy = useMemo(() => citasHoyOrdenadas(citas), [citas])

  const citasFiltradas = useMemo(() => {
    const filtros = { estado: filtroEstado, servicioId: filtroServicio }
    if (modoVista === 'dia') {
      filtros.fechaDia = fechaReferencia
    } else if (modoVista === 'semana') {
      filtros.diasSemana = diasSemana
    }
    return filtrarAgendaVeterinario(citas, filtros)
  }, [citas, filtroEstado, filtroServicio, modoVista, fechaReferencia, diasSemana])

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

  const marcarAtendida = async (id) => {
    const resultado = await cambiarEstado(id, ESTADOS_CITA.realizada)
    setMensaje(resultado.ok ? 'Cita marcada como atendida.' : resultado.error)
    return resultado
  }

  const mensajeVacio =
    citas.length === 0
      ? 'No tienes citas asignadas todavía. La recepción debe confirmarlas con tu usuario como veterinario.'
      : 'No hay citas en este rango con los filtros seleccionados.'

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
      {cargando && (
        <p className="text-secondary">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando tu agenda…
        </p>
      )}
      {mensaje && (
        <Alert variant="info" dismissible onClose={() => setMensaje('')}>
          {mensaje}
        </Alert>
      )}

      <Row className="g-3 mb-4" role="region" aria-label="Resumen veterinario">
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Mis citas hoy" valor={metricas.hoy} />
        </Col>
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Pendientes" valor={metricas.pendientes} />
        </Col>
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Confirmadas" valor={metricas.confirmadas} />
        </Col>
        <Col xs={12} md>
          <TarjetaMetricaPanel
            titulo="Próximas atenciones"
            valor={metricas.proximas}
            descripcion="Futuras, no canceladas"
          />
        </Col>
      </Row>

      <PanelProximasVacunasVeterinario />

      {proxima && (
        <Card className="mb-4 border-primary border-2 shadow-sm">
          <Card.Body>
            <Card.Title as="h2" className="h6 text-primary">
              Próxima atención
            </Card.Title>
            <div className="d-flex flex-wrap justify-content-between gap-2 align-items-start">
              <div>
                <p className="mb-1 fw-semibold">
                  {proxima.fecha} · {proxima.hora} — {proxima.nombreMascota}
                </p>
                <p className="mb-1 small text-secondary">{proxima.servicio}</p>
                {proxima.especie && (
                  <p className="mb-0 small">Especie: {proxima.especie}</p>
                )}
              </div>
              <EtiquetaEstadoCita estado={proxima.estado} tipo={proxima.tipo} />
            </div>
            <Button
              className="mt-3"
              variant="outline-primary"
              size="sm"
              onClick={() => setCitaActiva(proxima)}
            >
              Ver detalle
            </Button>
          </Card.Body>
        </Card>
      )}

      <section className="mb-4" aria-label="Agenda de hoy">
        <h2 className="h5 mb-3">Agenda de hoy</h2>
        {!agendaHoy.length ? (
          <p className="text-muted" role="status">
            Sin citas asignadas para hoy.
          </p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {agendaHoy.map((c) => (
              <button
                key={c.id}
                type="button"
                className="btn btn-light text-start border shadow-sm"
                onClick={() => setCitaActiva(c)}
              >
                <span className="fw-semibold me-2">{c.hora}</span>
                {c.nombreMascota} — {c.servicio}
                <span className="ms-2">
                  <EtiquetaEstadoCita estado={c.estado} tipo={c.tipo} />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="mb-4" aria-label="Filtros de mi agenda">
        <h2 className="h5 mb-3">Mi agenda</h2>
        <Row className="g-3 mb-3">
          <Col md={3}>
            <Form.Label className="small">Estado</Form.Label>
            <Form.Select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              aria-label="Filtrar por estado"
            >
              {FILTROS_ESTADO.map((f) => (
                <option key={f.valor} value={f.valor}>
                  {f.etiqueta}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Label className="small">Servicio</Form.Label>
            <Form.Select
              value={filtroServicio}
              onChange={(e) => setFiltroServicio(e.target.value)}
              aria-label="Filtrar por servicio"
            >
              <option value="">Todos</option>
              {servicios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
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
              aria-label="Fecha de referencia"
            />
          </Col>
          <Col md={3}>
            <Form.Label className="small">Vista escritorio</Form.Label>
            <div className="btn-group w-100" role="group" aria-label="Modo agenda">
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

      <ModalDetalleCitaVeterinario
        cita={citaActiva}
        mostrar={Boolean(citaActiva)}
        onCerrar={() => setCitaActiva(null)}
        onMarcarAtendida={marcarAtendida}
        veterinarioIdSesion={usuario?.id}
      />
    </>
  )
}