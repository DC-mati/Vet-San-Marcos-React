import { useState } from 'react'
import { Form, Button, Alert } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../../context/AuthContext'
import { resolverDestinoTrasLogin } from '../../utils/destinoLogin'

/**
 * Inicia sesión con el correo y la contraseña registrados en la API.
 * El rol lo entrega el servidor dentro del JWT.
 */
export default function FormularioLogin() {
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const handleSubmit = async (evento) => {
    evento.preventDefault()
    setMensaje('')
    setEnviando(true)

    const resultado = await login(correo, clave)
    setEnviando(false)

    if (!resultado.ok) {
      setMensaje(resultado.error)
      return
    }

    const destino = resolverDestinoTrasLogin(
      location.state?.desde,
      resultado.usuario.rol,
    )
    navigate(destino)
  }

  return (
    <Form onSubmit={handleSubmit} id="login-form">
      {mensaje && <Alert variant="danger">{mensaje}</Alert>}

      <Form.Group className="mb-3" controlId="email">
        <Form.Label>Correo electrónico</Form.Label>
        <Form.Control
          type="email"
          placeholder="tu@correo.cl"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          autoComplete="username"
        />
      </Form.Group>

      <p className="mb-3 small text-secondary">
        Usa la cuenta registrada en Veterinaria San Marcos. La contraseña tiene al menos 8 caracteres.
      </p>

      <Form.Group className="mb-3" controlId="password">
        <Form.Label>Contraseña</Form.Label>
        <Form.Control
          type="password"
          placeholder="••••••••"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
        />
      </Form.Group>

      <Button variant="primary" type="submit" className="w-100 mt-2" disabled={enviando}>
        {enviando ? 'Ingresando...' : 'Iniciar sesión'}
      </Button>

      <p className="text-center mt-3 mb-0">
        <Link to="/registro">Crear cuenta de dueño</Link>
      </p>
    </Form>
  )
}
