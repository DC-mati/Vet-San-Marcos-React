import { useCallback, useEffect, useMemo, useState } from 'react'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

import TarjetaMetricaPanel from '../molecules/TarjetaMetricaPanel'
import AgendaRecepcionCalendario, {
  ListaCitasRecepcionMovil,
} from './AgendaRecepcionCalendario'
import ModalGestionCitaRecepcion from './ModalGestionCitaRecepcion'
import { useCitas } from '../../context/CitasContext'
import { useServicios } from '../../context/ServiciosContext'
import { ESTADOS_CITA } from '../../utils/estadosCita'
import { fechaIsoHoy } from '../../utils/fechasCita'
import { listarTecnicos, listarVeterinarios } from '../../services/usuariosService'
import {
  agruparPorFecha,
  diasSemanaDesde,
  filtrarCitasRecepcion,
  inicioSemanaDesde,
  metricasRecepcion,
} from '../../utils/recepcionAgenda'

const FILTROS_ESTADO = [
  { valor: 'todas', etiqueta: 'Todos los estados' },
  { valor: ESTADOS_CITA.pendiente, etiqueta: 'Pendientes' },
  { valor: ESTADOS_CITA.confirmada, etiqueta: 'Confirmadas' },
  { valor: ESTADOS_CITA.cancelada, etiqueta: 'Canceladas' },
  { valor: ESTADOS_CITA.realizada, etiqueta: 'Realizadas' },
]

export default function RecepcionContenido() {
  const { citas, cargando, errorCarga, cambiarEstado, eliminar, reagendar, recargar } =
    useCitas()
  const { servicios } = useServicios()

  const [filtroEstado, setFiltroEstado] = useState('todas')
  const [filtroServicio, setFiltroServicio] = useState('')
  const [filtroVeterinario, setFiltroVeterinario] = useState('')
  const [textoBusqueda, setTextoBusqueda] = useState('')
  const [modoVista, setModoVista] = useState('semana')
  const [fechaReferencia, setFechaReferencia] = useState(fechaIsoHoy())
  const [inicioSemana, setInicioSemana] = useState(() => inicioSemanaDesde(fechaIsoHoy()))
  const [veterinarios, setVeterinarios] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [veterinarioConfirmacion, setVeterinarioConfirmacion] = useState('')
  const [citaActiva, setCitaActiva] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [tipoMensaje, setTipoMensaje] = useState('info')

  useEffect(() => {
    let vigente = true
    listarVeterinarios().then((resultado) => {
      if (!vigente) {
        return
      }
      setVeterinarios(resultado.veterinarios || [])
      if (!resultado.ok) {
        setMensaje(resultado.error)
        setTipoMensaje('warning')
      }
    })
    listarTecnicos().then((resultado) => {
      if (!vigente) {
        return
      }
      setTecnicos(resultado.tecnicos || [])
    })
    return () => {
      vigente = false
    }
  }, [])

  useEffect(() => {
    if (modoVista === 'semana') {
      setInicioSemana(inicioSemanaDesde(fechaReferencia))
    }
  }, [fechaReferencia, modoVista])

  const diasSemana = useMemo(() => diasSemanaDesde(inicioSemana), [inicioSemana])

  const metricas = useMemo(() => metricasRecepcion(citas), [citas])

  const citasFiltradas = useMemo(() => {
    const filtros = {
      estado: filtroEstado,
      veterinarioId: filtroVeterinario,
      servicioId: filtroServicio,
      textoBusqueda,
    }
    if (modoVista === 'dia') {
      filtros.fechaDia = fechaReferencia
    } else if (modoVista === 'semana') {
      filtros.diasSemana = diasSemana
    }
    return filtrarCitasRecepcion(citas, filtros)
  }, [
    citas,
    filtroEstado,
    filtroVeterinario,
    filtroServicio,
    textoBusqueda,
    modoVista,
    fechaReferencia,
    diasSemana,
  ])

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

  const notificar = (texto, variante = 'info') => {
    setMensaje(texto)
    setTipoMensaje(variante)
  }

  const confirmarCita = async (id, veterinarioId) => {
    const resultado = await cambiarEstado(id, ESTADOS_CITA.confirmada, { veterinarioId })
    notificar(
      resultado.ok ? 'Cita confirmada correctamente.' : resultado.error,
      resultado.ok ? 'success' : /reservado|409/i.test(resultado.error || '') ? 'warning' : 'danger',
    )
    return resultado
  }

  const cancelarCita = async (id) => {
    const resultado = await eliminar(id)
    notificar(
      resultado.ok ? 'La cita quedó cancelada.' : resultado.error,
      resultado.ok ? 'success' : 'danger',
    )
    return resultado
  }

  const reagendarCita = async (id, datos) => {
    const resultado = await reagendar(id, datos)
    notificar(
      resultado.ok ? 'Horario actualizado.' : resultado.error,
      resultado.ok ? 'success' : /reservado|409/i.test(resultado.error || '') ? 'warning' : 'danger',
    )
    return resultado
  }

  const mensajeVacio =
    citas.length === 0
      ? 'Aún no hay citas en el sistema. Las solicitudes de clientes aparecerán aquí.'
      : 'No hay citas con los filtros actuales. Prueba ampliar la fecha o el estado.'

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
          Cargando citas desde la API…
        </p>
      )}

      {mensaje && (
        <Alert variant={tipoMensaje} dismissible onClose={() => setMensaje('')}>
          {mensaje}
        </Alert>
      )}

      <Row className="g-3 mb-4" role="region" aria-label="Resumen de citas">
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Citas hoy" valor={metricas.hoy} />
        </Col>
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Pendientes" valor={metricas.pendientes} />
        </Col>
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Confirmadas" valor={metricas.confirmadas} />
        </Col>
        <Col xs={6} md>
          <TarjetaMetricaPanel titulo="Canceladas" valor={metricas.canceladas} />
        </Col>
        <Col xs={12} md>
          <TarjetaMetricaPanel
            titulo="Próximas atenciones"
            valor={metricas.proximas}
            descripcion="Citas futuras pendientes o confirmadas"
          />
        </Col>
      </Row>

      <section className="mb-4" aria-label="Filtros de agenda">
        <Row className="g-3">
          <Col md={4}>
            <Form.Label className="small">Buscar mascota o dueño</Form.Label>
            <Form.Control
              type="search"
              placeholder="Nombre, correo o servicio"
              value={textoBusqueda}
              onChange={(e) => setTextoBusqueda(e.target.value)}
              aria-label="Buscar citas"
            />
          </Col>
          <Col md={2}>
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
            <Form.Label className="small">Profesional</Form.Label>
            <Form.Select
              value={filtroVeterinario}
              onChange={(e) => setFiltroVeterinario(e.target.value)}
              aria-label="Filtrar por veterinario"
            >
              <option value="">Todos</option>
              {veterinarios.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={4}>
            <Form.Label className="small">Fecha de referencia</Form.Label>
            <Form.Control
              type="date"
              value={fechaReferencia}
              onChange={(e) => setFechaReferencia(e.target.value)}
              aria-label="Fecha de referencia"
            />
          </Col>
          <Col md={4}>
            <Form.Label className="small">Vista (escritorio)</Form.Label>
            <div className="btn-group w-100" role="group" aria-label="Modo de vista">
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
            <Form.Text muted className="d-md-none">
              En celular siempre verás la lista por fecha.
            </Form.Text>
          </Col>
          <Col md={4}>
            <Form.Label className="small">Veterinario por defecto al confirmar</Form.Label>
            <Form.Select
              value={veterinarioConfirmacion}
              onChange={(e) => setVeterinarioConfirmacion(e.target.value)}
            >
              <option value="">Selecciona en cada cita</option>
              {veterinarios.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                </option>
              ))}
            </Form.Select>
          </Col>
        </Row>
      </section>

      <Alert variant="secondary" className="small py-2">
        No hay propuesta de horario guardada en la API: use confirmar, cancelar o reagendar con
        horarios disponibles (Fase A).
      </Alert>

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

      <ModalGestionCitaRecepcion
        cita={citaActiva}
        mostrar={Boolean(citaActiva)}
        onCerrar={() => setCitaActiva(null)}
        veterinarios={veterinarios}
        tecnicos={tecnicos}
        veterinarioDefault={veterinarioConfirmacion}
        onConfirmar={confirmarCita}
        onCancelar={cancelarCita}
        onReagendar={reagendarCita}
        onAsignacionTecnico={recargar}
      />
    </>
  )
}