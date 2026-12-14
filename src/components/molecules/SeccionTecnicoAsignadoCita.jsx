import { useCallback, useEffect, useMemo, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Spinner from 'react-bootstrap/Spinner'

import { ESTADOS_CITA } from '../../utils/estadosCita'
import {
  asignarTecnicoACita,
  listarAsignacionesTecnicoCita,
} from '../../services/tecnicoAsignacionService'

export default function SeccionTecnicoAsignadoCita({
  citaId,
  estadoCita,
  tecnicos,
  mostrar,
  onAsignacionGuardada,
}) {
  const [asignaciones, setAsignaciones] = useState([])
  const [tecnicoId, setTecnicoId] = useState('')
  const [cargando, setCargando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [tipoMensaje, setTipoMensaje] = useState('success')

  const puedeAsignar =
    estadoCita === ESTADOS_CITA.pendiente || estadoCita === ESTADOS_CITA.confirmada

  const recargar = useCallback(async () => {
    if (!citaId) {
      return
    }
    setCargando(true)
    const r = await listarAsignacionesTecnicoCita(citaId)
    setAsignaciones(r.asignaciones || [])
    setCargando(false)
    if (!r.ok) {
      setMensaje(r.error || 'No se pudieron cargar las asignaciones.')
      setTipoMensaje('danger')
    }
  }, [citaId])

  useEffect(() => {
    if (!mostrar || !citaId) {
      return
    }
    setMensaje('')
    setTecnicoId('')
    recargar()
  }, [mostrar, citaId, recargar])

  const idsAsignados = useMemo(
    () => new Set(asignaciones.map((a) => a.tecnicoId)),
    [asignaciones],
  )

  const tecnicosDisponibles = useMemo(
    () => (tecnicos || []).filter((t) => !idsAsignados.has(t.id)),
    [tecnicos, idsAsignados],
  )

  const asignar = async () => {
    if (!tecnicoId) {
      setMensaje('Selecciona un técnico de la lista.')
      setTipoMensaje('warning')
      return
    }
    setGuardando(true)
    setMensaje('')
    const r = await asignarTecnicoACita(citaId, tecnicoId)
    setGuardando(false)
    if (!r.ok) {
      setMensaje(r.error || 'No se pudo asignar.')
      setTipoMensaje('danger')
      return
    }
    setTecnicoId('')
    await recargar()
    if (onAsignacionGuardada) {
      await onAsignacionGuardada()
    }
    setMensaje(
      r.duplicado
        ? 'Ese técnico ya estaba asignado a esta cita.'
        : 'Técnico asignado correctamente. Aparecerá en su panel /tecnico.',
    )
    setTipoMensaje(r.duplicado ? 'info' : 'success')
  }

  return (
    <section className="border-top pt-3 mt-3" aria-labelledby="tecnico-asignado-titulo">
      <h3 id="tecnico-asignado-titulo" className="h6 mb-2">
        Técnico asignado
      </h3>

      {cargando && (
        <p className="small text-secondary" role="status">
          <Spinner animation="border" size="sm" className="me-2" aria-hidden />
          Cargando asignaciones…
        </p>
      )}

      {!cargando && asignaciones.length === 0 && (
        <p className="small text-muted mb-2" role="status">
          Ningún técnico asignado todavía.
        </p>
      )}

      {!cargando && asignaciones.length > 0 && (
        <ul className="list-unstyled small mb-2" aria-label="Técnicos asignados a la cita">
          {asignaciones.map((a) => (
            <li key={a.tecnicoId} className="mb-1">
              <span className="fw-semibold">{a.tecnicoNombre}</span>
            </li>
          ))}
        </ul>
      )}

      {mensaje && (
        <Alert variant={tipoMensaje} className="small py-2" role="status">
          {mensaje}
        </Alert>
      )}

      {!puedeAsignar && (
        <p className="small text-muted mb-0">
          Solo se asignan técnicos a citas pendientes o confirmadas.
        </p>
      )}

      {puedeAsignar && (
        <>
          {(tecnicos || []).length === 0 ? (
            <p className="small text-muted mb-0">
              No hay técnicos activos disponibles para asignar.
            </p>
          ) : (
            <Form.Group className="mb-2">
              <Form.Label htmlFor="select-tecnico-cita" className="small">
                Agregar técnico
              </Form.Label>
              <Form.Select
                id="select-tecnico-cita"
                value={tecnicoId}
                disabled={guardando || tecnicosDisponibles.length === 0}
                onChange={(e) => setTecnicoId(e.target.value)}
                aria-describedby="ayuda-tecnico-cita"
              >
                <option value="">
                  {tecnicosDisponibles.length === 0
                    ? 'Todos los técnicos ya están asignados'
                    : 'Selecciona…'}
                </option>
                {tecnicosDisponibles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                  </option>
                ))}
              </Form.Select>
              <Form.Text id="ayuda-tecnico-cita" muted className="d-block">
                Una cita puede tener varios técnicos. No se puede quitar asignación desde aquí (B3.1).
              </Form.Text>
            </Form.Group>
          )}
          {(tecnicos || []).length > 0 && (
            <Button
              type="button"
              variant="outline-primary"
              size="sm"
              className="w-100 w-md-auto"
              disabled={
                guardando
                || !tecnicoId
                || tecnicosDisponibles.length === 0
              }
              onClick={asignar}
            >
              {guardando ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" aria-hidden />
                  Guardando…
                </>
              ) : (
                'Asignar técnico'
              )}
            </Button>
          )}
        </>
      )}
    </section>
  )
}