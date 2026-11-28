import { useCallback, useEffect, useState } from 'react'
import Table from 'react-bootstrap/Table'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import Alert from 'react-bootstrap/Alert'

import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import { enlacesAdmin, etiquetaRol } from '../constants/navegacionPaneles'
import {
  actualizarUsuarioAdmin,
  crearUsuarioAdmin,
  listarUsuariosParaAdmin,
} from '../services/usuariosService'
import { useTituloPagina } from '../hooks/useTitulodePagina'

const ROLES = [
  { valor: 'cliente', etiqueta: 'Dueño de mascota' },
  { valor: 'recepcion', etiqueta: 'Recepcionista' },
  { valor: 'admin', etiqueta: 'Administrador' },
  { valor: 'veterinario', etiqueta: 'Veterinario' },
  { valor: 'tecnico', etiqueta: 'Técnico' },
]

export default function AdminUsuariosPage() {
  useTituloPagina('Usuarios')
  const [usuarios, setUsuarios] = useState([])
  const [mensaje, setMensaje] = useState('')
  const [mostrarAlta, setMostrarAlta] = useState(false)
  const [editando, setEditando] = useState(null)
  const [formAlta, setFormAlta] = useState({
    nombre: '',
    correo: '',
    contrasena: '',
    rol: 'cliente',
  })

  const recargar = useCallback(async () => {
    const resultado = await listarUsuariosParaAdmin()
    setUsuarios(resultado.usuarios || [])
    if (!resultado.ok) {
      setMensaje(resultado.error)
    }
  }, [])

  useEffect(() => {
    recargar()
  }, [recargar])

  const guardarAlta = async (evento) => {
    evento.preventDefault()
    const resultado = await crearUsuarioAdmin(formAlta)
    setMensaje(resultado.ok ? 'Usuario creado correctamente.' : resultado.error)
    if (resultado.ok) {
      setMostrarAlta(false)
      setFormAlta({ nombre: '', correo: '', contrasena: '', rol: 'cliente' })
      recargar()
    }
  }

  return (
    <PlantillaAdmin
      titulo="Gestión de usuarios"
      descripcion="Administra las cuentas, los roles y el estado de los usuarios."
      enlaces={enlacesAdmin}
    >

      {mensaje && (
        <Alert variant="info" dismissible onClose={() => setMensaje('')}>
          {mensaje}
        </Alert>
      )}

      <Button className="mb-3" onClick={() => setMostrarAlta(true)}>
        Crear usuario
      </Button>

      <div className="table-responsive">
        <Table striped hover>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Origen</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id || u.correo}>
                <td>{u.nombre}</td>
                <td>{u.correo}</td>
                <td>{etiquetaRol[u.rol] || u.rol}</td>
                <td>{u.activo ? 'Activo' : 'Inactivo'}</td>
                <td>{u.origen}</td>
                <td>
                  <Button size="sm" onClick={() => setEditando(u)}>
                    Editar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <Modal show={mostrarAlta} onHide={() => setMostrarAlta(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Nueva cuenta</Modal.Title>
        </Modal.Header>
        <Form onSubmit={guardarAlta}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                value={formAlta.nombre}
                onChange={(e) =>
                  setFormAlta({ ...formAlta, nombre: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Correo</Form.Label>
              <Form.Control
                type="email"
                value={formAlta.correo}
                onChange={(e) =>
                  setFormAlta({ ...formAlta, correo: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Contraseña inicial</Form.Label>
              <Form.Control
                type="password"
                value={formAlta.contrasena}
                minLength={8}
                onChange={(e) =>
                  setFormAlta({ ...formAlta, contrasena: e.target.value })
                }
                required
              />
              <Form.Text muted>Mínimo 8 caracteres. No se vuelve a mostrar.</Form.Text>
            </Form.Group>
            <Form.Group>
              <Form.Label>Rol</Form.Label>
              <Form.Select
                value={formAlta.rol}
                onChange={(e) =>
                  setFormAlta({ ...formAlta, rol: e.target.value })
                }
              >
                {ROLES.map((r) => (
                  <option key={r.valor} value={r.valor}>
                    {r.etiqueta}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setMostrarAlta(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Guardar
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={Boolean(editando)} onHide={() => setEditando(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Editar {editando?.correo}</Modal.Title>
        </Modal.Header>
        <Form
          onSubmit={async (e) => {
            e.preventDefault()
            const fd = new FormData(e.currentTarget)
            const resultado = await actualizarUsuarioAdmin(editando, {
              nombre: fd.get('nombre'),
              rol: fd.get('rol'),
              activo: fd.get('activo') === 'true',
            })
            setMensaje(resultado.ok ? 'Usuario actualizado.' : resultado.error)
            if (resultado.ok) {
              setEditando(null)
              recargar()
            }
          }}
        >
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                name="nombre"
                defaultValue={editando?.nombre}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rol</Form.Label>
              <Form.Select name="rol" defaultValue={editando?.rol}>
                {ROLES.map((r) => (
                  <option key={r.valor} value={r.valor}>
                    {r.etiqueta}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group>
              <Form.Label>Estado</Form.Label>
              <Form.Select
                name="activo"
                defaultValue={editando?.activo ? 'true' : 'false'}
              >
                <option value="true">Activo</option>
                <option value="false">Inactivo</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setEditando(null)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Guardar cambios
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </PlantillaAdmin>
  )
}
