import { useCallback, useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Spinner from 'react-bootstrap/Spinner'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import { obtenerFranjasDisponibles } from '../../services/disponibilidadService'

export default function SelectorFranjasHorarias({
  fecha,
  servicioId,
  veterinarioId,
  valor,
  onElegir,
  intervaloMs = 60000,
}) {
  const [cargando, setCargando] = useState(false)
  const [franjas, setFranjas] = useState([])
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [sinConfig, setSinConfig] = useState(false)

  const recargar = useCallback(async () => {
    if (!fecha || !servicioId) {
      setFranjas([])
      return
    }
    setCargando(true)
    setError('')
    const resultado = await obtenerFranjasDisponibles({ fecha, servicioId, veterinarioId })
    setCargando(false)
    setFranjas(resultado.franjas)
    setMensaje(resultado.mensaje || '')
    setSinConfig(Boolean(resultado.sinConfig))
    setError(resultado.ok ? '' : resultado.error || '')
  }, [fecha, servicioId, veterinarioId])

  useEffect(() => {
    recargar()
  }, [recargar])

  useEffect(() => {
    if (!intervaloMs || !fecha || !servicioId) {
      return undefined
    }
    const id = setInterval(recargar, intervaloMs)
    return () => clearInterval(id)
  }, [recargar, intervaloMs, fecha, servicioId])

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        recargar()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [recargar])

  if (!fecha || !servicioId) {
    return (
      <Alert variant="secondary" className="small mb-0">
        Elige servicio y fecha para ver horarios disponibles.
      </Alert>
    )
  }

  return (
    <div className="border rounded p-3 bg-light">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2">
        <Form.Label className="mb-0">Horario disponible</Form.Label>
        <Button variant="outline-secondary" size="sm" onClick={recargar} type="button">
          Actualizar
        </Button>
      </div>
      {cargando && (
        <p className="mb-2 text-muted small">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando horarios…
        </p>
      )}
      {error && (
        <Alert variant="danger" className="small py-2">
          {error}
        </Alert>
      )}
      {sinConfig && (
        <Alert variant="warning" className="small py-2">
          Aún no hay horarios configurados en la clínica.
        </Alert>
      )}
      {!error && !cargando && franjas.length === 0 && (
        <Alert variant="info" className="small py-2 mb-2">
          {mensaje || 'No encontramos horarios disponibles para esta fecha.'}
        </Alert>
      )}
      <div className="d-flex flex-wrap gap-2" role="listbox" aria-label="Franjas horarias">
        {franjas.map((f) => (
          <Button
            key={f.fechaHora}
            variant={valor === f.fechaHora ? 'primary' : 'outline-primary'}
            size="sm"
            type="button"
            onClick={() => onElegir(f)}
            aria-pressed={valor === f.fechaHora}
          >
            {f.hora}
          </Button>
        ))}
      </div>
    </div>
  )
}