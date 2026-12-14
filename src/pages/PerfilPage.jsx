import { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'

import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import { enlacesDePanel, etiquetaRol } from '../constants/navegacionPaneles'
import { useAuth } from '../context/AuthContext'
import { useTituloPagina } from '../hooks/useTitulodePagina'
import { obtenerUsuarioPorId } from '../services/usuariosService'

const estadoInicial = {
  nombre: '',
  correo: '',
}

export default function PerfilPage() {
  useTituloPagina('Mi perfil')
  const { usuario, actualizarPerfil } = useAuth()
  const [formulario, setFormulario] = useState(estadoInicial)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [exito, setExito] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    async function cargar() {
      if (!usuario?.id) {
        setCargando(false)
        return
      }

      setCargando(true)
      const resultado = await obtenerUsuarioPorId(usuario.id)
      if (!vigente) {
        return
      }

      const datos = resultado.usuario || usuario
      setFormulario({
        nombre: datos.nombre || '',
        correo: datos.correo || '',
      })
      setError(resultado.ok ? '' : resultado.error)
      setCargando(false)
    }

    cargar()

    return () => {
      vigente = false
    }
  }, [usuario?.id])

  function actualizarCampo(evento) {
    const { name, value } = evento.target
    setFormulario((actual) => ({ ...actual, [name]: value }))
    setExito('')
    setError('')
  }

  async function guardar(evento) {
    evento.preventDefault()
    if (guardando) return

    setExito('')
    setError('')
    setGuardando(true)

    const resultado = await actualizarPerfil({
      nombre: formulario.nombre,
      correo: formulario.correo,
    })

    setGuardando(false)

    if (!resultado.ok) {
      setError(resultado.error)
      return
    }

    setFormulario({
      nombre: resultado.usuario.nombre,
      correo: resultado.usuario.correo,
    })
    setExito(resultado.mensaje || 'Datos actualizados correctamente')
  }

  const rolTexto = etiquetaRol[usuario?.rol] || usuario?.rol || 'Usuario'

  return (
    <PlantillaAdmin
      titulo="Mi perfil"
      descripcion="Consulta y actualiza tu nombre y correo. El rol no se modifica desde aquí."
      enlaces={enlacesDePanel(usuario?.rol)}
    >
      <Card className="perfil-form border-0 shadow-sm">
        <Card.Body>
          {cargando && (
            <p className="text-secondary mb-0">Cargando tu cuenta...</p>
          )}

          {!cargando && (
            <Form onSubmit={guardar} noValidate>
              {exito && <Alert variant="success">{exito}</Alert>}
              {error && <Alert variant="danger">{error}</Alert>}

              <Form.Group className="mb-3" controlId="perfil-nombre">
                <Form.Label>Nombre</Form.Label>
                <Form.Control
                  name="nombre"
                  value={formulario.nombre}
                  onChange={actualizarCampo}
                  maxLength={100}
                  required
                  disabled={guardando}
                  autoComplete="name"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="perfil-correo">
                <Form.Label>Correo</Form.Label>
                <Form.Control
                  name="correo"
                  type="email"
                  value={formulario.correo}
                  onChange={actualizarCampo}
                  maxLength={254}
                  required
                  disabled={guardando}
                  autoComplete="email"
                />
              </Form.Group>

              <Form.Group className="mb-4" controlId="perfil-rol">
                <Form.Label>Rol</Form.Label>
                <Form.Control value={rolTexto} readOnly disabled />
                <Form.Text>
                  El rol lo asigna la administración. No se envía en esta pantalla.
                </Form.Text>
              </Form.Group>

              <Button type="submit" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </Form>
          )}
        </Card.Body>
      </Card>
    </PlantillaAdmin>
  )
}
