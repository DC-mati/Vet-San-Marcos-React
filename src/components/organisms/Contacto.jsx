
import { useState } from 'react'

import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import Alert from 'react-bootstrap/Alert'

import { enviarMensajeContacto } from '../../services/contactoService'

const datosIniciales = {
  nombre: '',
  correo: '',
  telefono: '',
  motivo: '',
  mensaje: '',
}

/**
 * @param {boolean} tituloPrincipal - true en /contacto (H1), false en Inicio (H2)
 */
export default function ContactSection({ tituloPrincipal = false }) {
  const Titulo = tituloPrincipal ? 'h1' : 'h2'

  const [datos, setDatos] = useState(datosIniciales)
  const [estado, setEstado] = useState(null)
  const [enviando, setEnviando] = useState(false)

  function actualizarCampo(evento) {
    const { name, value } = evento.target

    setDatos((actuales) => ({
      ...actuales,
      [name]: value,
    }))
  }

  async function handleSubmit(evento) {
    evento.preventDefault()

    if (enviando) return

    setEstado(null)
    setEnviando(true)

    try {
      const resultado = await enviarMensajeContacto(datos)

      if (!resultado.ok) {
        setEstado({
          tipo: 'danger',
          texto: resultado.error,
        })
        return
      }

      setDatos({ ...datosIniciales })

      setEstado({
        tipo: 'success',
        texto: 'Tu consulta fue enviada correctamente. Gracias por contactarnos.',
      })
    } catch {
      setEstado({
        tipo: 'danger',
        texto: 'No se pudo enviar la consulta. Inténtalo nuevamente.',
      })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section
      id="contacto"
      className="home-section home-contact"
    >
      <Container fluid="xxl" className="px-3 px-lg-4">
        <div className="home-contact__grid">
          <div>
            <p className="home-eyebrow">Estamos para ayudarte</p>

            <Titulo>Contacto</Titulo>

            <p>
              Completa el formulario para dejar una consulta.
            </p>

            <p>
              <strong>Ubicación:</strong> Rancagua,
              Región de O'Higgins
            </p>

            <iframe
              className="home-contact__map"
              title="Mapa referencial de Rancagua"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-70.82%2C-34.22%2C-70.66%2C-34.12&amp;layer=mapnik"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <p className="home-contact__map-nota">
              Mapa referencial de la ciudad. El proyecto no registra una
              dirección de calle de la clínica.
            </p>

            <p>
              <strong>Atención:</strong> Perros, gatos,
              conejos y aves
            </p>
          </div>

          <div className="home-contact__panel">
            <Form onSubmit={handleSubmit} noValidate>
              <Form.Group className="mb-3" controlId="contact-name">
                <Form.Label>Nombre *</Form.Label>
                <Form.Control
                  name="nombre"
                  value={datos.nombre}
                  onChange={actualizarCampo}
                  maxLength={100}
                  required
                  disabled={enviando}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="contact-email">
                <Form.Label>Correo *</Form.Label>
                <Form.Control
                  name="correo"
                  type="email"
                  value={datos.correo}
                  onChange={actualizarCampo}
                  maxLength={254}
                  required
                  disabled={enviando}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="contact-phone">
                <Form.Label>Teléfono</Form.Label>
                <Form.Control
                  name="telefono"
                  type="tel"
                  value={datos.telefono}
                  onChange={actualizarCampo}
                  maxLength={40}
                  disabled={enviando}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="contact-subject">
                <Form.Label>Motivo *</Form.Label>
                <Form.Select
                  name="motivo"
                  value={datos.motivo}
                  onChange={actualizarCampo}
                  required
                  disabled={enviando}
                >
                  <option value="">Selecciona una opción</option>
                  <option value="Cita">Consulta por cita</option>
                  <option value="Servicio">Consulta por servicio</option>
                  <option value="Mascota">Consulta por mascota</option>
                  <option value="Otro">Otra consulta</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3" controlId="contact-message">
                <Form.Label>Mensaje *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={5}
                  name="mensaje"
                  value={datos.mensaje}
                  onChange={actualizarCampo}
                  maxLength={5000}
                  required
                  disabled={enviando}
                />
              </Form.Group>

              {estado && (
                <Alert
                  variant={estado.tipo}
                  role={estado.tipo === 'danger' ? 'alert' : 'status'}
                  aria-live="polite"
                >
                  {estado.texto}
                </Alert>
              )}

              <Button
                type="submit"
                variant="primary"
                disabled={enviando}
              >
                {enviando ? 'Enviando consulta...' : 'Enviar consulta'}
              </Button>
            </Form>
          </div>
        </div>
      </Container>
    </section>
  )
}