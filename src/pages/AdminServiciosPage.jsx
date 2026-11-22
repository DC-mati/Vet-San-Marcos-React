import { useState } from 'react'
import Table from 'react-bootstrap/Table'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import Alert from 'react-bootstrap/Alert'

import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import FormularioServicio from '../components/organisms/FormularioServicio'
import { enlacesAdmin } from '../constants/navegacionPaneles'
import { useServicios } from '../context/ServiciosContext'
import { formatoPrecio } from '../utils/formatoPrecio'
import { useTituloPagina } from '../hooks/useTitulodePagina'

export default function AdminServiciosPage() {
  useTituloPagina('Admin servicios')
  const { servicios, agregar, editar, eliminar } = useServicios()
  const [mostrarModal, setMostrarModal] = useState(false)
  const [editando, setEditando] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [eliminarCodigo, setEliminarCodigo] = useState(null)

  const abrirNuevo = () => {
    setEditando(null)
    setMostrarModal(true)
  }

  const abrirEditar = (servicio) => {
    setEditando(servicio)
    setMostrarModal(true)
  }

  const guardar = async (datos) => {
    const resultado = editando
      ? await editar(editando.codigo, datos)
      : await agregar(datos)

    setFeedback(resultado.ok ? 'Guardado correctamente.' : resultado.error)
    if (resultado.ok) {
      setMostrarModal(false)
    }
  }

  return (
    <PlantillaAdmin titulo="Administración de servicios" enlaces={enlacesAdmin}>
      {feedback && (
        <Alert variant="info" onClose={() => setFeedback('')} dismissible>
          {feedback}
        </Alert>
      )}

      <Button className="mb-3" onClick={abrirNuevo}>
        Nuevo servicio
      </Button>

      <div className="table-responsive">
        <Table striped hover>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Duración</th>
              <th>Precio</th>
              <th>Estado</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {servicios.map((s) => (
              <tr key={s.codigo}>
                <td>{s.nombre}</td>
                <td>{s.duracion}</td>
                <td>{formatoPrecio(s.precio)}</td>
                <td>{s.activo === false ? 'Inactivo' : 'Activo'}</td>
                <td className="text-end">
                  <Button
                    size="sm"
                    variant="outline-primary"
                    className="me-2"
                    onClick={() => abrirEditar(s)}
                  >
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-danger"
                    onClick={() => setEliminarCodigo(s.codigo)}
                  >
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <Modal show={Boolean(eliminarCodigo)} onHide={() => setEliminarCodigo(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Eliminar servicio</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          ¿Eliminar este servicio? Si ya tiene citas, la API pedirá desactivarlo.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setEliminarCodigo(null)}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              const resultado = await eliminar(eliminarCodigo)
              setFeedback(
                resultado.ok ? 'Servicio eliminado.' : resultado.error,
              )
              setEliminarCodigo(null)
            }}
          >
            Sí, eliminar
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={mostrarModal} onHide={() => setMostrarModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editando ? 'Editar servicio' : 'Nuevo servicio'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <FormularioServicio
            servicioInicial={editando}
            onGuardar={guardar}
            onCancelar={() => setMostrarModal(false)}
          />
        </Modal.Body>
      </Modal>
    </PlantillaAdmin>
  )
}
