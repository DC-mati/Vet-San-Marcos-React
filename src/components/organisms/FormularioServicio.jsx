import { useState } from 'react'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import Alert from 'react-bootstrap/Alert'

const vacio = {
  nombre: '',
  descripcion: '',
  duracionMin: 30,
  precio: '',
  activo: true,
}

/** Formulario de servicios alineado con los campos de la API. */
export default function FormularioServicio({
  servicioInicial = null,
  onGuardar,
  onCancelar,
}) {
  const [datos, setDatos] = useState(() => {
    if (!servicioInicial) {
      return vacio
    }

    return {
      nombre: servicioInicial.nombre || '',
      descripcion: servicioInicial.descripcion || servicioInicial.observaciones || '',
      duracionMin: servicioInicial.duracionMin || 30,
      precio: servicioInicial.precio ?? '',
      activo: servicioInicial.activo !== false,
    }
  })
  const [error, setError] = useState('')

  const esEdicion = Boolean(servicioInicial)

  const cambiar = (campo, valor) => {
    setDatos((prev) => ({ ...prev, [campo]: valor }))
    setError('')
  }

  const enviar = (evento) => {
    evento.preventDefault()
    const duracionMin = Number(datos.duracionMin)
    const precio = Number(datos.precio)

    if (!datos.nombre.trim() || datos.nombre.trim().length < 2) {
      setError('El nombre debe tener entre 2 y 100 caracteres.')
      return
    }

    if (!Number.isFinite(precio) || precio < 0) {
      setError('El precio debe ser un número mayor o igual que cero.')
      return
    }

    if (!Number.isInteger(duracionMin) || duracionMin < 5 || duracionMin > 480) {
      setError('La duración debe ser un entero entre 5 y 480 minutos.')
      return
    }

    onGuardar({
      ...datos,
      precio,
      duracionMin,
      activo: Boolean(datos.activo),
    })
  }

  return (
    <Form onSubmit={enviar}>
      {error && <Alert variant="danger">{error}</Alert>}

      <Form.Group className="mb-3">
        <Form.Label>Nombre</Form.Label>
        <Form.Control
          value={datos.nombre}
          onChange={(e) => cambiar('nombre', e.target.value)}
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Descripción</Form.Label>
        <Form.Control
          as="textarea"
          rows={2}
          value={datos.descripcion}
          onChange={(e) => cambiar('descripcion', e.target.value)}
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Duración (minutos)</Form.Label>
        <Form.Control
          type="number"
          min="5"
          max="480"
          value={datos.duracionMin}
          onChange={(e) => cambiar('duracionMin', e.target.value)}
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Precio (CLP)</Form.Label>
        <Form.Control
          type="number"
          min="0"
          value={datos.precio}
          onChange={(e) => cambiar('precio', e.target.value)}
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Check
          type="checkbox"
          label="Servicio activo en el catálogo público"
          checked={datos.activo}
          onChange={(e) => cambiar('activo', e.target.checked)}
        />
      </Form.Group>

      <div className="d-flex gap-2">
        <Button type="submit" variant="primary">
          {esEdicion ? 'Guardar cambios' : 'Crear servicio'}
        </Button>
        {onCancelar && (
          <Button type="button" variant="outline-secondary" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
      </div>
    </Form>
  )
}
