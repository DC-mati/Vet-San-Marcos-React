import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'

import EtiquetaEstadoCita from '../atoms/EtiquetaEstadoCita'

export default function ModalDetalleCitaTecnico({ cita, mostrar, onCerrar }) {
  if (!cita) {
    return null
  }

  return (
    <Modal show={mostrar} onHide={onCerrar} size="lg" aria-labelledby="detalle-cita-tecnico">
      <Modal.Header closeButton>
        <Modal.Title id="detalle-cita-tecnico">Apoyo — {cita.nombreMascota}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Alert variant="secondary" className="small">
          Vista de apoyo operativo. No puedes registrar diagnósticos ni modificar datos clínicos
          restringidos (Fase C).
        </Alert>
        <dl className="row small mb-0">
          <dt className="col-sm-4">Estado</dt>
          <dd className="col-sm-8">
            <EtiquetaEstadoCita estado={cita.estado} tipo={cita.tipo} />
          </dd>
          <dt className="col-sm-4">Fecha y hora</dt>
          <dd className="col-sm-8">
            {cita.fecha} {cita.hora}
          </dd>
          <dt className="col-sm-4">Mascota</dt>
          <dd className="col-sm-8">
            {cita.nombreMascota}
            {cita.especie && ` (${cita.especie})`}
          </dd>
          <dt className="col-sm-4">Servicio</dt>
          <dd className="col-sm-8">
            {cita.servicio}
            {cita.duracionMin ? ` · ${cita.duracionMin} min` : ''}
          </dd>
          <dt className="col-sm-4">Veterinario</dt>
          <dd className="col-sm-8">{cita.veterinarioNombre || 'Sin asignar'}</dd>
          <dt className="col-sm-4">Motivo</dt>
          <dd className="col-sm-8">{cita.motivo || '—'}</dd>
        </dl>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="link" onClick={onCerrar}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  )
}