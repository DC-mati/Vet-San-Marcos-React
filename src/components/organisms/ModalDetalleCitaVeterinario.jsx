import { useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'

import EtiquetaEstadoCita from '../atoms/EtiquetaEstadoCita'
import { puedeMarcarRealizada } from '../../utils/citasEstados'
import { formatoPrecio } from '../../utils/formatoPrecio'

export default function ModalDetalleCitaVeterinario({
  cita,
  mostrar,
  onCerrar,
  onMarcarAtendida,
  veterinarioIdSesion,
}) {
  const [procesando, setProcesando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  if (!cita) {
    return null
  }

  const esPropia =
    !cita.veterinarioId || cita.veterinarioId === veterinarioIdSesion

  const marcar = async () => {
    setProcesando(true)
    setMensaje('')
    const r = await onMarcarAtendida(cita.id)
    setProcesando(false)
    if (r.ok) {
      onCerrar()
      return
    }
    setMensaje(r.error || 'No se pudo actualizar.')
  }

  const duracion =
    cita.duracionMin != null ? `${cita.duracionMin} min` : '—'

  return (
    <Modal show={mostrar} onHide={onCerrar} size="lg" aria-labelledby="detalle-cita-vet">
      <Modal.Header closeButton>
        <Modal.Title id="detalle-cita-vet">Atención — {cita.nombreMascota}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {!esPropia && (
          <Alert variant="danger">Esta cita no está asignada a tu usuario.</Alert>
        )}
        {mensaje && <Alert variant="danger">{mensaje}</Alert>}

        <dl className="row small mb-3">
          <dt className="col-sm-4">Estado</dt>
          <dd className="col-sm-8">
            <EtiquetaEstadoCita estado={cita.estado} tipo={cita.tipo} />
          </dd>
          <dt className="col-sm-4">Fecha y hora</dt>
          <dd className="col-sm-8">
            {cita.fecha} {cita.hora} (America/Santiago)
          </dd>
          <dt className="col-sm-4">Mascota</dt>
          <dd className="col-sm-8">
            {cita.nombreMascota}
            {cita.especie && (
              <span className="text-muted">
                {' '}
                — {cita.especie}
                {cita.raza ? `, ${cita.raza}` : ''}
              </span>
            )}
          </dd>
          <dt className="col-sm-4">Servicio</dt>
          <dd className="col-sm-8">
            {cita.servicio} · {duracion}
          </dd>
          <dt className="col-sm-4">Dueño</dt>
          <dd className="col-sm-8">
            {cita.nombreDueno || '—'}
            {cita.correoDueno && (
              <div className="text-muted">{cita.correoDueno}</div>
            )}
          </dd>
          <dt className="col-sm-4">Motivo</dt>
          <dd className="col-sm-8">{cita.motivo || 'Sin motivo registrado'}</dd>
          <dt className="col-sm-4">Precio referencial</dt>
          <dd className="col-sm-8">
            {cita.precio > 0 ? formatoPrecio(cita.precio) : '—'}
          </dd>
        </dl>

        {cita.mascotaId && (
          <Button
            as={Link}
            to={`/veterinario/ficha/${cita.mascotaId}`}
            state={{ nombreMascota: cita.nombreMascota, citaId: cita.id }}
            variant="primary"
            className="me-2"
            onClick={onCerrar}
          >
            Abrir ficha clínica
          </Button>
        )}
      </Modal.Body>
      <Modal.Footer className="flex-wrap gap-2">
        {esPropia && puedeMarcarRealizada(cita) && (
          <Button variant="primary" disabled={procesando} onClick={marcar}>
            Marcar como atendida
          </Button>
        )}
        <Button variant="link" onClick={onCerrar}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}