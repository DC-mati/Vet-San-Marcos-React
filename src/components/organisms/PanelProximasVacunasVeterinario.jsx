import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import ListGroup from 'react-bootstrap/ListGroup'
import Spinner from 'react-bootstrap/Spinner'

import { etiquetaEstadoProxima, listarProximasVacunas } from '../../services/vacunacionService'

export default function PanelProximasVacunasVeterinario() {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    ;(async () => {
      const r = await listarProximasVacunas(20)
      if (activo) {
        setDatos(r.ok ? r : null)
        setCargando(false)
      }
    })()
    return () => {
      activo = false
    }
  }, [])

  if (cargando) {
    return (
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body className="text-center py-4">
          <Spinner animation="border" size="sm" aria-hidden />
          <span className="visually-hidden">Cargando vacunas</span>
        </Card.Body>
      </Card>
    )
  }

  if (!datos) {
    return null
  }

  const destacadas = [...(datos.vencidas || []), ...(datos.proximas || [])].slice(0, 6)

  return (
    <Card className="border-0 shadow-sm mb-4">
      <Card.Body>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <Card.Title as="h2" className="h6 mb-0">
            Vacunas — próximas y vencidas
          </Card.Title>
          <Badge bg="secondary" pill>
            {(datos.vencidas || []).length} vencida(s)
          </Badge>
        </div>
        {destacadas.length === 0 ? (
          <p className="text-secondary small mb-0">
            Sin fechas de próxima dosis registradas en tus pacientes.
          </p>
        ) : (
          <ListGroup variant="flush" className="mb-3">
            {destacadas.map((v) => {
              const est = etiquetaEstadoProxima(v.estadoProxima)
              return (
                <ListGroup.Item key={v.id} className="px-0">
                  <div className="d-flex justify-content-between gap-2">
                    <span>
                      <strong>{v.mascotaNombre}</strong>
                      {' — '}
                      {v.nombreVacuna}
                    </span>
                    <Badge bg={est.variante}>{est.texto}</Badge>
                  </div>
                  <p className="small text-secondary mb-1">
                    Próxima: {v.proximaDosis || 'sin fecha'}
                  </p>
                  <Button
                    as={Link}
                    to={`/veterinario/ficha/${v.mascotaId}`}
                    size="sm"
                    variant="outline-primary"
                  >
                    Abrir ficha
                  </Button>
                </ListGroup.Item>
              )
            })}
          </ListGroup>
        )}
        <p className="small text-muted mb-0">
          Las fechas son las registradas por el equipo; no se calculan esquemas automáticos.
        </p>
      </Card.Body>
    </Card>
  )
}