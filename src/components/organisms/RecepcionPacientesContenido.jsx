import { useEffect, useState } from 'react'
import Table from 'react-bootstrap/Table'
import Alert from 'react-bootstrap/Alert'

import { listarMascotas } from '../../services/mascotasService'

/** Listado de mascotas activas que la API entrega al personal. */
export default function RecepcionPacientesContenido() {
  const [mascotas, setMascotas] = useState([])
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    let vigente = true

    listarMascotas().then((resultado) => {
      if (!vigente) {
        return
      }
      setMascotas(resultado.mascotas || [])
      setMensaje(resultado.ok ? '' : resultado.error)
    })

    return () => {
      vigente = false
    }
  }, [])

  if (mensaje) {
    return <Alert variant="warning">{mensaje}</Alert>
  }

  if (!mascotas.length) {
    return <p className="text-secondary">No hay mascotas registradas todavía.</p>
  }

  return (
    <div className="table-responsive">
      <Table striped hover>
        <thead>
          <tr>
            <th>Mascota</th>
            <th>Especie</th>
            <th>Dueño (correo)</th>
          </tr>
        </thead>
        <tbody>
          {mascotas.map((m) => (
            <tr key={m.id}>
              <td>{m.nombre}</td>
              <td>{m.especie}</td>
              <td>{m.tutorCorreo || '—'}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}
