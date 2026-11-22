import { useEffect, useMemo, useState } from 'react'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Alert from 'react-bootstrap/Alert'

import TablaCitas from './TablaCitas'
import TarjetaMetricaPanel from '../molecules/TarjetaMetricaPanel'
import { useCitas } from '../../context/CitasContext'
import { ordenarCitasRecepcion } from '../../utils/citasEstados'
import { ESTADOS_CITA } from '../../utils/estadosCita'
import { citaEnFechaIso, fechaIsoHoy } from '../../utils/fechasCita'
import { listarVeterinarios } from '../../services/usuariosService'

const FILTROS = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'Pendiente', etiqueta: 'Pendientes' },
  { valor: 'Confirmada', etiqueta: 'Confirmadas' },
  { valor: 'Cancelada', etiqueta: 'Canceladas' },
]

/**
 * Herramientas operativas de recepción sin layout.
 * Se reutiliza en el panel de recepcionista y en la vista admin /admin/recepcion.
 */
export default function RecepcionContenido() {
  const { citas, cargando, errorCarga, cambiarEstado, eliminar } = useCitas()
  const [filtro, setFiltro] = useState('todas')
  // Sin fecha inicial: se listan todas las solicitudes; el filtro por día es opcional.
  const [fechaAgenda, setFechaAgenda] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [veterinarios, setVeterinarios] = useState([])
  const [veterinarioId, setVeterinarioId] = useState('')

  useEffect(() => {
    let vigente = true
    listarVeterinarios().then((resultado) => {
      if (!vigente) {
        return
      }
      setVeterinarios(resultado.veterinarios || [])
      if (!resultado.ok) {
        setMensaje(resultado.error)
      }
    })
    return () => {
      vigente = false
    }
  }, [])

  const resumen = useMemo(
    () => ({
      pendientes: citas.filter((c) => c.estado === 'Pendiente').length,
      confirmadas: citas.filter((c) => c.estado === 'Confirmada').length,
      canceladas: citas.filter((c) => c.estado === ESTADOS_CITA.cancelada).length,
      hoy: citas.filter((c) => citaEnFechaIso(c, fechaIsoHoy())).length,
    }),
    [citas],
  )

  const citasVisibles = useMemo(() => {
    let base = citas
    if (filtro !== 'todas') {
      base = base.filter((c) => c.estado === filtro)
    }
    if (fechaAgenda) {
      base = base.filter((c) => citaEnFechaIso(c, fechaAgenda))
    }
    return ordenarCitasRecepcion(base)
  }, [citas, filtro, fechaAgenda])

  const confirmar = async (id) => {
    if (!veterinarioId) {
      setMensaje('Selecciona un veterinario antes de confirmar la cita.')
      return
    }

    const resultado = await cambiarEstado(id, ESTADOS_CITA.confirmada, {
      veterinarioId,
    })
    setMensaje(
      resultado.ok ? 'Cita confirmada correctamente.' : resultado.error,
    )
  }

  return (
    <>
      {errorCarga && <Alert variant="warning">{errorCarga}</Alert>}
      {cargando && <p className="text-secondary">Cargando citas...</p>}
      {mensaje && (
        <Alert variant="info" dismissible onClose={() => setMensaje('')}>
          {mensaje}
        </Alert>
      )}

      <Row className="g-3 mb-4">
        <Col md={3}>
          <TarjetaMetricaPanel
            titulo="Citas del día"
            valor={resumen.hoy}
            descripcion="Según fecha de hoy"
          />
        </Col>
        <Col md={3}>
          <TarjetaMetricaPanel
            titulo="Solicitudes pendientes"
            valor={resumen.pendientes}
            descripcion="Requieren confirmación con un veterinario"
          />
        </Col>
        <Col md={3}>
          <TarjetaMetricaPanel
            titulo="Citas confirmadas"
            valor={resumen.confirmadas}
            descripcion="Horario validado"
          />
        </Col>
        <Col md={3}>
          <TarjetaMetricaPanel
            titulo="Citas canceladas"
            valor={resumen.canceladas}
            descripcion="El historial se conserva"
          />
        </Col>
      </Row>

      <Form.Group className="mb-3" style={{ maxWidth: 320 }}>
        <Form.Label>Filtrar por fecha de agenda (opcional)</Form.Label>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <Form.Control
            type="date"
            value={fechaAgenda}
            onChange={(e) => setFechaAgenda(e.target.value)}
          />
          {fechaAgenda ? (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setFechaAgenda('')}
            >
              Ver todas las fechas
            </button>
          ) : null}
        </div>
        <Form.Text muted>
          Por defecto se muestran citas de cualquier día. Las métricas de arriba
          siguen usando la fecha de hoy.
        </Form.Text>
      </Form.Group>

      <Form.Group className="mb-3" style={{ maxWidth: 420 }}>
        <Form.Label>Veterinario que atenderá las confirmaciones</Form.Label>
        <Form.Select
          value={veterinarioId}
          onChange={(e) => setVeterinarioId(e.target.value)}
        >
          <option value="">Selecciona un veterinario...</option>
          {veterinarios.map((vet) => (
            <option key={vet.id} value={vet.id}>
              {vet.nombre}
            </option>
          ))}
        </Form.Select>
        <Form.Text muted>
          La API exige un veterinario activo para pasar una cita a confirmada.
          No hay propuesta de horario: se confirma o se cancela.
          Recepción no marca la cita como realizada.
        </Form.Text>
      </Form.Group>

      <Form.Group className="mb-3" style={{ maxWidth: 320 }}>
        <Form.Label>Filtrar por estado</Form.Label>
        <Form.Select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          {FILTROS.map((f) => (
            <option key={f.valor} value={f.valor}>
              {f.etiqueta}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <TablaCitas
        citas={citasVisibles}
        modo="recepcion"
        onConfirmar={confirmar}
        onEliminar={async (id) => {
          const resultado = await eliminar(id)
          setMensaje(resultado.ok ? 'La cita quedó cancelada.' : resultado.error)
        }}
        mensajeVacio="No hay citas con el filtro seleccionado."
      />
    </>
  )
}
