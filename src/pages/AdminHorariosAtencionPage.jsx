import { useCallback, useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'
import Table from 'react-bootstrap/Table'

import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import { enlacesAdmin } from '../constants/navegacionPaneles'
import { useTituloPagina } from '../hooks/useTitulodePagina'
import { guardarJornadaClinica, obtenerJornadaClinica } from '../services/agendaService'
import {
  ETIQUETA_DIA,
  ORDEN_DIAS_SEMANA,
  crearJornadaInicialVacia,
  jornadaDesdeApi,
  pausasDesdeApi,
  validarJornadaClinica,
} from '../utils/validarJornadaClinica'

function nuevaPausa() {
  return {
    idLocal: `p-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    diaSemana: 1,
    horaInicio: '13:00',
    horaFin: '14:00',
  }
}

export default function AdminHorariosAtencionPage() {
  useTituloPagina('Horarios de atención')
  const [jornadas, setJornadas] = useState(() => crearJornadaInicialVacia())
  const [pausas, setPausas] = useState([])
  const [cierres, setCierres] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [exito, setExito] = useState('')
  const [error, setError] = useState('')
  const [sinMigracion, setSinMigracion] = useState(false)
  const [sinConfigurar, setSinConfigurar] = useState(false)

  const recargar = useCallback(async () => {
    setCargando(true)
    setError('')
    const resultado = await obtenerJornadaClinica()
    setCargando(false)

    if (resultado.sinMigracion) {
      setSinMigracion(true)
      setJornadas(crearJornadaInicialVacia())
      setPausas([])
      setCierres([])
      setSinConfigurar(true)
      setError(resultado.error || 'Migración de agenda pendiente en la base de datos.')
      return
    }

    if (!resultado.ok) {
      setError(resultado.error || 'No se pudo cargar la jornada.')
      return
    }

    setSinMigracion(false)
    const j = jornadaDesdeApi(resultado.jornadas)
    setJornadas(j)
    setPausas(pausasDesdeApi(resultado.pausas))
    setCierres(
      (resultado.cierresExcepcionales || []).map((c, indice) => ({
        idLocal: `c-${indice}`,
        fecha: c.fecha || '',
        motivo: c.motivo || '',
      })),
    )
    const hayActivo = (resultado.jornadas || []).some((fila) => fila.activo !== false)
    setSinConfigurar(!hayActivo || resultado.jornadas.length === 0)
  }, [])

  useEffect(() => {
    recargar()
  }, [recargar])

  const actualizarDia = (diaSemana, campo, valor) => {
    setJornadas((prev) =>
      prev.map((fila) =>
        fila.diaSemana === diaSemana ? { ...fila, [campo]: valor } : fila,
      ),
    )
    setExito('')
  }

  const agregarPausa = () => {
    setPausas((prev) => [...prev, nuevaPausa()])
  }

  const actualizarPausa = (idLocal, campo, valor) => {
    setPausas((prev) =>
      prev.map((p) => (p.idLocal === idLocal ? { ...p, [campo]: valor } : p)),
    )
  }

  const quitarPausa = (idLocal) => {
    setPausas((prev) => prev.filter((p) => p.idLocal !== idLocal))
  }

  const agregarCierre = () => {
    setCierres((prev) => [
      ...prev,
      { idLocal: `c-${Date.now()}`, fecha: '', motivo: '' },
    ])
  }

  const actualizarCierre = (idLocal, campo, valor) => {
    setCierres((prev) =>
      prev.map((c) => (c.idLocal === idLocal ? { ...c, [campo]: valor } : c)),
    )
  }

  const quitarCierre = (idLocal) => {
    setCierres((prev) => prev.filter((c) => c.idLocal !== idLocal))
  }

  const guardar = async (evento) => {
    evento.preventDefault()
    setExito('')
    setError('')

    const payload = {
      jornadas: jornadas.map((j) => ({
        diaSemana: j.diaSemana,
        horaApertura: j.horaApertura,
        horaCierre: j.horaCierre,
        activo: j.activo !== false,
      })),
      pausas: pausas.map((p) => ({
        diaSemana: p.diaSemana,
        horaInicio: p.horaInicio,
        horaFin: p.horaFin,
      })),
      cierresExcepcionales: cierres
        .filter((c) => (c.fecha || '').trim())
        .map((c) => ({
          fecha: c.fecha.trim(),
          motivo: (c.motivo || '').trim() || null,
        })),
    }

    const validacion = validarJornadaClinica(payload)
    if (!validacion.ok) {
      setError(validacion.general || 'Revisa los horarios antes de guardar.')
      return
    }

    setGuardando(true)
    const resultado = await guardarJornadaClinica(payload)
    setGuardando(false)

    if (!resultado.ok) {
      setError(
        resultado.errores?.length
          ? resultado.errores.join(' ')
          : resultado.error || 'No se pudo guardar.',
      )
      return
    }

    setExito('Jornada clínica guardada correctamente (zona horaria America/Santiago).')
    setSinConfigurar(false)
    await recargar()
  }

  return (
    <PlantillaAdmin
      titulo="Horarios de atención"
      descripcion="Configura la jornada de la clínica, descansos y días cerrados. Sin horarios definidos no se ofrecen reservas ficticias."
      enlaces={enlacesAdmin}
    >
      {cargando && (
        <p className="text-muted">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando configuración…
        </p>
      )}

      {sinMigracion && (
        <Alert variant="warning">
          Las tablas de agenda aún no existen en este entorno. Ejecute la migración 04 con respaldo
          antes de guardar en producción.
        </Alert>
      )}

      {!cargando && sinConfigurar && !sinMigracion && (
        <Alert variant="info">
          Aún no hay días de atención activos. Activa al menos un día y guarda para habilitar la
          disponibilidad en reservas.
        </Alert>
      )}

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {exito && (
        <Alert variant="success" dismissible onClose={() => setExito('')}>
          {exito}
        </Alert>
      )}

      <Form onSubmit={guardar} className="mb-4">
        <Card className="mb-4 shadow-sm">
          <Card.Header as="h2" className="h5 mb-0">
            Días de la semana
          </Card.Header>
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th scope="col">Día</th>
                    <th scope="col">Atiende</th>
                    <th scope="col">Apertura</th>
                    <th scope="col">Cierre</th>
                  </tr>
                </thead>
                <tbody>
                  {jornadas
                    .sort(
                      (a, b) =>
                        ORDEN_DIAS_SEMANA.indexOf(a.diaSemana) -
                        ORDEN_DIAS_SEMANA.indexOf(b.diaSemana),
                    )
                    .map((fila) => (
                      <tr key={fila.diaSemana}>
                        <th scope="row">{ETIQUETA_DIA[fila.diaSemana]}</th>
                        <td>
                          <Form.Check
                            type="switch"
                            id={`activo-${fila.diaSemana}`}
                            label={fila.activo !== false ? 'Abierto' : 'Cerrado'}
                            checked={fila.activo !== false}
                            onChange={(e) =>
                              actualizarDia(fila.diaSemana, 'activo', e.target.checked)
                            }
                            aria-labelledby={`dia-${fila.diaSemana}`}
                          />
                        </td>
                        <td>
                          <Form.Control
                            type="time"
                            value={fila.horaApertura}
                            onChange={(e) =>
                              actualizarDia(fila.diaSemana, 'horaApertura', e.target.value)
                            }
                            disabled={fila.activo === false}
                            aria-label={`Apertura ${ETIQUETA_DIA[fila.diaSemana]}`}
                          />
                        </td>
                        <td>
                          <Form.Control
                            type="time"
                            value={fila.horaCierre}
                            onChange={(e) =>
                              actualizarDia(fila.diaSemana, 'horaCierre', e.target.value)
                            }
                            disabled={fila.activo === false}
                            aria-label={`Cierre ${ETIQUETA_DIA[fila.diaSemana]}`}
                          />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>

        <Card className="mb-4 shadow-sm">
          <Card.Header className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span className="fw-semibold">Descansos / colación</span>
            <Button type="button" size="sm" variant="outline-primary" onClick={agregarPausa}>
              Agregar descanso
            </Button>
          </Card.Header>
          <Card.Body>
            {pausas.length === 0 && (
              <p className="text-muted mb-0 small">
                Opcional. Los descansos deben estar dentro de la jornada del día elegido.
              </p>
            )}
            {pausas.map((p) => (
              <Row key={p.idLocal} className="g-2 mb-3 align-items-end">
                <Col xs={12} md={4}>
                  <Form.Label className="small">Día</Form.Label>
                  <Form.Select
                    value={p.diaSemana}
                    onChange={(e) =>
                      actualizarPausa(p.idLocal, 'diaSemana', Number(e.target.value))
                    }
                  >
                    {ORDEN_DIAS_SEMANA.map((d) => (
                      <option key={d} value={d}>
                        {ETIQUETA_DIA[d]}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col xs={6} md={3}>
                  <Form.Label className="small">Inicio</Form.Label>
                  <Form.Control
                    type="time"
                    value={p.horaInicio}
                    onChange={(e) => actualizarPausa(p.idLocal, 'horaInicio', e.target.value)}
                  />
                </Col>
                <Col xs={6} md={3}>
                  <Form.Label className="small">Fin</Form.Label>
                  <Form.Control
                    type="time"
                    value={p.horaFin}
                    onChange={(e) => actualizarPausa(p.idLocal, 'horaFin', e.target.value)}
                  />
                </Col>
                <Col xs={12} md={2}>
                  <Button
                    type="button"
                    variant="outline-danger"
                    size="sm"
                    className="w-100"
                    onClick={() => quitarPausa(p.idLocal)}
                  >
                    Quitar
                  </Button>
                </Col>
              </Row>
            ))}
          </Card.Body>
        </Card>

        <Card className="mb-4 shadow-sm">
          <Card.Header className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span className="fw-semibold">Cierres excepcionales</span>
            <Button type="button" size="sm" variant="outline-secondary" onClick={agregarCierre}>
              Agregar fecha cerrada
            </Button>
          </Card.Header>
          <Card.Body>
            {cierres.length === 0 && (
              <p className="text-muted mb-0 small">Feriados o cierres puntuales (sin reservas ese día).</p>
            )}
            {cierres.map((c) => (
              <Row key={c.idLocal} className="g-2 mb-3 align-items-end">
                <Col xs={12} md={4}>
                  <Form.Label className="small">Fecha</Form.Label>
                  <Form.Control
                    type="date"
                    value={c.fecha}
                    onChange={(e) => actualizarCierre(c.idLocal, 'fecha', e.target.value)}
                  />
                </Col>
                <Col xs={12} md={6}>
                  <Form.Label className="small">Motivo (opcional)</Form.Label>
                  <Form.Control
                    type="text"
                    value={c.motivo}
                    maxLength={200}
                    onChange={(e) => actualizarCierre(c.idLocal, 'motivo', e.target.value)}
                    placeholder="Ej.: mantención"
                  />
                </Col>
                <Col xs={12} md={2}>
                  <Button
                    type="button"
                    variant="outline-danger"
                    size="sm"
                    className="w-100"
                    onClick={() => quitarCierre(c.idLocal)}
                  >
                    Quitar
                  </Button>
                </Col>
              </Row>
            ))}
          </Card.Body>
        </Card>

        <div className="d-flex flex-wrap gap-2">
          <Button type="submit" variant="primary" disabled={guardando || sinMigracion}>
            {guardando ? 'Guardando…' : 'Guardar jornada'}
          </Button>
          <Button type="button" variant="outline-secondary" onClick={recargar} disabled={cargando}>
            Recargar
          </Button>
        </div>
        <p className="small text-muted mt-3 mb-0">
          Zona horaria de referencia: <strong>America/Santiago</strong>.
        </p>
      </Form>
    </PlantillaAdmin>
  )
}