import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import ListGroup from 'react-bootstrap/ListGroup'
import Spinner from 'react-bootstrap/Spinner'

import { listarCitasVacunacionTecnico } from '../../services/vacunacionService'

export default function SeccionVacunacionTecnico() {
  const [citas, setCitas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const recargar = useCallback(async () => {
    setCargando(true)
    const r = await listarCitasVacunacionTecnico()
    setCargando(false)
    if (r.ok) {
      setCitas(r.citas)
      setError('')
    } else {
      setError(r.error || 'No se pudieron cargar citas de vacunación.')
    }
  }, [])

  useEffect(() => {
    recargar()
  }, [recargar])

  return (
    <Card className="border-0 shadow-sm mb-4">
      <Card.Body>
        <Card.Title as="h2" className="h6 mb-3">
          Citas de vacunación asignadas
        </Card.Title>
        <p className="small text-secondary">
          Solo pacientes con asignación activa. Registrar vacuna no modifica diagnósticos.
        </p>
        {error ? <Alert variant="danger" className="py-2">{error}</Alert> : null}
        {cargando ? (
          <Spinner animation="border" size="sm" role="status" aria-hidden />
        ) : citas.length === 0 ? (
          <p className="text-secondary small mb-0">No hay citas de vacunación asignadas.</p>
        ) : (
          <ListGroup variant="flush">
            {citas.map((c) => (
              <ListGroup.Item key={c.id} className="px-0">
                <strong>{c.mascotaNombre}</strong>
                <span className="d-block small text-secondary">
                  {c.servicioNombre} · {new Date(c.fechaHora).toLocaleString('es-CL')}
                </span>
                <span className="small">
                  Veterinario responsable: {c.veterinarioNombre}
                </span>
                <div className="mt-2">
                  <Button
                    as={Link}
                    to={`/tecnico/vacunacion/${c.mascotaId}?citaId=${c.id}&vetId=${c.veterinarioId}`}
                    size="sm"
                    variant="outline-primary"
                  >
                    Registrar aplicación
                  </Button>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
      </Card.Body>
    </Card>
  )
}