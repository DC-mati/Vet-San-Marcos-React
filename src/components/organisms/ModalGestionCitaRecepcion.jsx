import { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Modal from 'react-bootstrap/Modal'

import EtiquetaEstadoCita from '../atoms/EtiquetaEstadoCita'
import SelectorFranjasHorarias from '../molecules/SelectorFranjasHorarias'
import { ESTADOS_CITA } from '../../utils/estadosCita'
import { puedeCancelarCita, puedeConfirmarCita } from '../../utils/citasEstados'
import { formatoPrecio } from '../../utils/formatoPrecio'
import SeccionTecnicoAsignadoCita from '../molecules/SeccionTecnicoAsignadoCita'

export default function ModalGestionCitaRecepcion({
  cita,
  mostrar,
  onCerrar,
  veterinarios,
  tecnicos = [],
  veterinarioDefault = '',
  onConfirmar,
  onCancelar,
  onReagendar,
  onAsignacionTecnico,
}) {
  const [vetLocal, setVetLocal] = useState(veterinarioDefault)
  const [fechaReagenda, setFechaReagenda] = useState('')
  const [franjaElegida, setFranjaElegida] = useState('')
  const [modo, setModo] = useState('detalle')
  const [mensaje, setMensaje] = useState('')
  const [procesando, setProcesando] = useState(false)

  useEffect(() => {
    if (!cita) {
      return
    }
    setVetLocal(veterinarioDefault || cita.veterinarioId || '')
    setFechaReagenda(cita.fecha || '')
    setFranjaElegida('')
    setModo('detalle')
    setMensaje('')
  }, [cita, veterinarioDefault, mostrar])

  if (!cita) {
    return null
  }

  const duracion =
    cita.duracionMin != null && Number.isFinite(cita.duracionMin)
      ? `${cita.duracionMin} min`
      : '—'

  const confirmar = async () => {
    if (!vetLocal) {
      setMensaje('Selecciona un veterinario para confirmar.')
      return
    }
    setProcesando(true)
    const r = await onConfirmar(cita.id, vetLocal)
    setProcesando(false)
    if (r.ok) {
      onCerrar()
      return
    }
    setMensaje(r.error || 'No se pudo confirmar.')
  }

  const cancelar = async () => {
    setProcesando(true)
    const r = await onCancelar(cita.id)
    setProcesando(false)
    if (r.ok) {
      onCerrar()
      return
    }
    setMensaje(r.error || 'No se pudo cancelar.')
  }

  const reagendar = async () => {
    if (!franjaElegida) {
      setMensaje('Elige un horario disponible.')
      return
    }
    setProcesando(true)
    const r = await onReagendar(cita.id, {
      fechaHora: franjaElegida,
      veterinarioId: vetLocal || cita.veterinarioId || undefined,
    })
    setProcesando(false)
    if (r.ok) {
      onCerrar()
      return
    }
    setMensaje(r.error || 'No se pudo reagendar.')
  }

  return (
    <Modal show={mostrar} onHide={onCerrar} size="lg" aria-labelledby="titulo-cita-recepcion">
      <Modal.Header closeButton>
        <Modal.Title id="titulo-cita-recepcion">
          Cita — {cita.nombreMascota}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {mensaje && (
          <Alert variant={/reservado|409|ocupado/i.test(mensaje) ? 'warning' : 'danger'}>
            {mensaje}
          </Alert>
        )}

        <dl className="row small mb-3">
          <dt className="col-sm-4">Estado</dt>
          <dd className="col-sm-8">
            <EtiquetaEstadoCita estado={cita.estado} tipo={cita.tipo} />
          </dd>
          <dt className="col-sm-4">Fecha y hora</dt>
          <dd className="col-sm-8">
            {cita.fecha} {cita.hora}
          </dd>
          <dt className="col-sm-4">Servicio</dt>
          <dd className="col-sm-8">
            {cita.servicio} · {duracion}
          </dd>
          <dt className="col-sm-4">Dueño</dt>
          <dd className="col-sm-8">
            {cita.nombreDueno}
            <div className="text-muted">{cita.correoDueno}</div>
          </dd>
          <dt className="col-sm-4">Profesional</dt>
          <dd className="col-sm-8">{cita.veterinarioNombre || 'Sin asignar'}</dd>
          <dt className="col-sm-4">Precio</dt>
          <dd className="col-sm-8">{cita.precio > 0 ? formatoPrecio(cita.precio) : '—'}</dd>
          {cita.motivo && (
            <>
              <dt className="col-sm-4">Motivo</dt>
              <dd className="col-sm-8">{cita.motivo}</dd>
            </>
          )}
        </dl>

        <SeccionTecnicoAsignadoCita
          citaId={cita.id}
          estadoCita={cita.estado}
          tecnicos={tecnicos}
          mostrar={mostrar}
          onAsignacionGuardada={onAsignacionTecnico}
        />

        {modo === 'reagendar' && (
          <>
            <Alert variant="info" className="small">
              Horarios según la jornada configurada (Fase A). No existe propuesta de horario al
              cliente en la API; al guardar se actualiza la cita directamente.
            </Alert>
            <Form.Group className="mb-3">
              <Form.Label>Nueva fecha</Form.Label>
              <Form.Control
                type="date"
                value={fechaReagenda}
                onChange={(e) => {
                  setFechaReagenda(e.target.value)
                  setFranjaElegida('')
                }}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Veterinario (para validar disponibilidad)</Form.Label>
              <Form.Select value={vetLocal} onChange={(e) => setVetLocal(e.target.value)}>
                <option value="">Sin filtrar por profesional</option>
                {veterinarios.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nombre}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <SelectorFranjasHorarias
              fecha={fechaReagenda}
              servicioId={cita.servicioId}
              veterinarioId={vetLocal || undefined}
              valor={franjaElegida}
              onElegir={(f) => setFranjaElegida(f.fechaHora)}
            />
          </>
        )}

        {(puedeConfirmarCita(cita) || puedeCancelarCita(cita)) && modo === 'detalle' && (
          <Form.Group className="mb-2">
            <Form.Label>Veterinario para confirmar</Form.Label>
            <Form.Select value={vetLocal} onChange={(e) => setVetLocal(e.target.value)}>
              <option value="">Selecciona…</option>
              {veterinarios.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        )}
      </Modal.Body>
      <Modal.Footer className="flex-wrap gap-2">
        {modo === 'detalle' && (
          <>
            {puedeConfirmarCita(cita) && (
              <Button variant="success" disabled={procesando} onClick={confirmar}>
                Confirmar cita
              </Button>
            )}
            {(cita.estado === ESTADOS_CITA.pendiente
              || cita.estado === ESTADOS_CITA.confirmada) && (
              <Button
                variant="outline-primary"
                disabled={procesando}
                onClick={() => setModo('reagendar')}
              >
                Reagendar
              </Button>
            )}
            {puedeCancelarCita(cita) && (
              <Button variant="outline-danger" disabled={procesando} onClick={cancelar}>
                Cancelar cita
              </Button>
            )}
          </>
        )}
        {modo === 'reagendar' && (
          <>
            <Button variant="primary" disabled={procesando} onClick={reagendar}>
              Guardar nuevo horario
            </Button>
            <Button variant="secondary" onClick={() => setModo('detalle')}>
              Volver
            </Button>
          </>
        )}
        <Button variant="link" onClick={onCerrar}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}