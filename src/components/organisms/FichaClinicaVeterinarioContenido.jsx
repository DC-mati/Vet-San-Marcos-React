import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Nav from 'react-bootstrap/Nav'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'

import SeccionVacunasClinica from './SeccionVacunasClinica'

import {
  actualizarResumenClinico,
  listarAtencionesMascota,
  obtenerFichaClinica,
  registrarAtencion,
} from '../../services/fichaClinicaService'

function calcularEdadTexto(fechaNacimiento) {
  if (!fechaNacimiento) {
    return null
  }
  const nac = new Date(`${fechaNacimiento}T12:00:00`)
  if (Number.isNaN(nac.getTime())) {
    return null
  }
  const hoy = new Date()
  let años = hoy.getFullYear() - nac.getFullYear()
  const mes = hoy.getMonth() - nac.getMonth()
  if (mes < 0 || (mes === 0 && hoy.getDate() < nac.getDate())) {
    años -= 1
  }
  return años >= 0 ? `${años} año${años === 1 ? '' : 's'}` : null
}

const CAMPOS_INICIALES = {
  motivo: '',
  sintomas: '',
  observaciones: '',
  diagnostico: '',
  tratamiento: '',
  medicamentos: '',
  indicaciones: '',
  proximoControl: '',
}

export default function FichaClinicaVeterinarioContenido({ mascotaId, citaId }) {
  const [ficha, setFicha] = useState(null)
  const [atenciones, setAtenciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [tipoMensaje, setTipoMensaje] = useState('info')
  const [alergias, setAlergias] = useState('')
  const [antecedentes, setAntecedentes] = useState('')
  const [formulario, setFormulario] = useState(CAMPOS_INICIALES)
  const [pestaña, setPestaña] = useState('clinica')

  const recargar = useCallback(async () => {
    setCargando(true)
    const [rFicha, rAtenciones] = await Promise.all([
      obtenerFichaClinica(mascotaId),
      listarAtencionesMascota(mascotaId),
    ])
    setCargando(false)
    if (rFicha.ok && rFicha.ficha) {
      setFicha(rFicha.ficha)
      setAlergias(rFicha.ficha.alergias || '')
      setAntecedentes(rFicha.ficha.antecedentes || '')
    } else {
      setMensaje(rFicha.error || 'No se pudo cargar la ficha.')
      setTipoMensaje('danger')
    }
    if (rAtenciones.ok) {
      setAtenciones(rAtenciones.atenciones || [])
    }
  }, [mascotaId])

  useEffect(() => {
    recargar()
  }, [recargar])

  const proximosControles = useMemo(
    () =>
      atenciones.filter((a) => a.proximoControl).sort((a, b) =>
        String(a.proximoControl).localeCompare(String(b.proximoControl)),
      ),
    [atenciones],
  )

  const tratamientos = useMemo(
    () => atenciones.filter((a) => a.tratamiento),
    [atenciones],
  )

  const guardarResumen = async (e) => {
    e.preventDefault()
    setGuardando(true)
    const r = await actualizarResumenClinico(mascotaId, { alergias, antecedentes })
    setGuardando(false)
    setMensaje(r.ok ? 'Resumen clínico guardado.' : r.error)
    setTipoMensaje(r.ok ? 'success' : 'danger')
    if (r.ok) {
      await recargar()
    }
  }

  const registrar = async (e) => {
    e.preventDefault()
    if (!(formulario.motivo || '').trim()) {
      setMensaje('El motivo de consulta es obligatorio.')
      setTipoMensaje('warning')
      return
    }
    setGuardando(true)
    const cuerpo = {
      ...formulario,
      citaId: citaId || undefined,
      proximoControl: formulario.proximoControl || null,
    }
    const r = await registrarAtencion(mascotaId, cuerpo)
    setGuardando(false)
    if (!r.ok) {
      setMensaje(r.error || 'No se pudo registrar.')
      setTipoMensaje('danger')
      return
    }
    setMensaje('Atención registrada correctamente.')
    setTipoMensaje('success')
    setFormulario(CAMPOS_INICIALES)
    await recargar()
  }

  const edad = ficha ? calcularEdadTexto(ficha.fechaNacimiento) : null

  if (cargando && !ficha) {
    return (
      <p className="text-secondary" role="status">
        <Spinner animation="border" size="sm" className="me-2" aria-hidden />
        Cargando ficha clínica…
      </p>
    )
  }

  if (!ficha) {
    return (
      <Alert variant="danger">
        {mensaje || 'Ficha no disponible.'}
        <Button variant="link" size="sm" onClick={recargar}>
          Reintentar
        </Button>
      </Alert>
    )
  }

  return (
    <>
      {mensaje && (
        <Alert variant={tipoMensaje} dismissible onClose={() => setMensaje('')} role="status">
          {mensaje}
        </Alert>
      )}

      <Card className="mb-4 border-primary border-2 shadow-sm">
        <Card.Body>
          <Row className="g-3">
            <Col md={8}>
              <Card.Title as="h2" className="h4 mb-1">
                {ficha.nombre}
              </Card.Title>
              <p className="mb-1 text-secondary">
                {ficha.especie}
                {ficha.raza ? ` · ${ficha.raza}` : ''}
                {ficha.sexo ? ` · ${ficha.sexo}` : ''}
              </p>
              <p className="mb-1 small">
                Dueño: <strong>{ficha.duenoNombre}</strong>
                <span className="text-muted d-block d-md-inline ms-md-2">{ficha.duenoCorreo}</span>
              </p>
              {(edad || ficha.fechaNacimiento) && (
                <p className="mb-0 small text-muted">
                  {edad ? `Edad aprox.: ${edad}` : ''}
                  {ficha.fechaNacimiento && (
                    <span>{edad ? ' · ' : ''}Nac.: {ficha.fechaNacimiento}</span>
                  )}
                </p>
              )}
              {ficha.pesoKg != null && (
                <p className="mb-0 small">Peso registrado: {ficha.pesoKg} kg</p>
              )}
            </Col>
            <Col md={4}>
              <p className="small fw-semibold mb-1">Alergias conocidas</p>
              <p className="small mb-2">{ficha.alergias?.trim() || 'Sin registrar'}</p>
              {citaId && (
                <p className="small text-muted mb-0">Cita vinculada: {citaId}</p>
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Nav variant="tabs" className="mb-3" role="tablist" aria-label="Secciones de ficha">
        <Nav.Item role="presentation">
          <Nav.Link
            role="tab"
            aria-selected={pestaña === 'clinica'}
            active={pestaña === 'clinica'}
            onClick={() => setPestaña('clinica')}
            href="#ficha-clinica"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setPestaña('clinica')
              }
            }}
          >
            Atención clínica
          </Nav.Link>
        </Nav.Item>
        <Nav.Item role="presentation">
          <Nav.Link
            role="tab"
            aria-selected={pestaña === 'vacunas'}
            active={pestaña === 'vacunas'}
            onClick={() => setPestaña('vacunas')}
            href="#ficha-vacunas"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setPestaña('vacunas')
              }
            }}
          >
            Vacunas
          </Nav.Link>
        </Nav.Item>
      </Nav>

      {pestaña === 'vacunas' ? (
        <SeccionVacunasClinica mascotaId={mascotaId} citaId={citaId} puedeRegistrar />
      ) : null}

      {pestaña === 'clinica' ? (
      <>
      <section className="mb-4" aria-labelledby="resumen-clinico-titulo">
        <h2 id="resumen-clinico-titulo" className="h5 mb-3">
          Resumen clínico
        </h2>
        <Form onSubmit={guardarResumen}>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="ficha-alergias">Alergias</Form.Label>
            <Form.Control
              id="ficha-alergias"
              as="textarea"
              rows={2}
              value={alergias}
              onChange={(e) => setAlergias(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="ficha-antecedentes">Antecedentes</Form.Label>
            <Form.Control
              id="ficha-antecedentes"
              as="textarea"
              rows={3}
              value={antecedentes}
              onChange={(e) => setAntecedentes(e.target.value)}
            />
          </Form.Group>
          <Button type="submit" variant="outline-primary" disabled={guardando}>
            Guardar resumen
          </Button>
        </Form>
      </section>

      <section className="mb-4" aria-labelledby="nueva-atencion-titulo">
        <h2 id="nueva-atencion-titulo" className="h5 mb-3">
          Registrar nueva atención
        </h2>
        <Form onSubmit={registrar}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label htmlFor="atencion-motivo">Motivo *</Form.Label>
                <Form.Control
                  id="atencion-motivo"
                  required
                  value={formulario.motivo}
                  onChange={(e) => setFormulario((f) => ({ ...f, motivo: e.target.value }))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label htmlFor="atencion-sintomas">Síntomas</Form.Label>
                <Form.Control
                  id="atencion-sintomas"
                  as="textarea"
                  rows={2}
                  value={formulario.sintomas}
                  onChange={(e) => setFormulario((f) => ({ ...f, sintomas: e.target.value }))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label htmlFor="atencion-diagnostico">Diagnóstico</Form.Label>
                <Form.Control
                  id="atencion-diagnostico"
                  as="textarea"
                  rows={2}
                  value={formulario.diagnostico}
                  onChange={(e) => setFormulario((f) => ({ ...f, diagnostico: e.target.value }))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label htmlFor="atencion-tratamiento">Tratamiento</Form.Label>
                <Form.Control
                  id="atencion-tratamiento"
                  as="textarea"
                  rows={2}
                  value={formulario.tratamiento}
                  onChange={(e) => setFormulario((f) => ({ ...f, tratamiento: e.target.value }))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label htmlFor="atencion-medicamentos">Medicamentos</Form.Label>
                <Form.Control
                  id="atencion-medicamentos"
                  as="textarea"
                  rows={2}
                  value={formulario.medicamentos}
                  onChange={(e) => setFormulario((f) => ({ ...f, medicamentos: e.target.value }))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label htmlFor="atencion-indicaciones">Indicaciones al dueño</Form.Label>
                <Form.Control
                  id="atencion-indicaciones"
                  as="textarea"
                  rows={2}
                  value={formulario.indicaciones}
                  onChange={(e) => setFormulario((f) => ({ ...f, indicaciones: e.target.value }))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label htmlFor="atencion-observaciones">Observaciones clínicas</Form.Label>
                <Form.Control
                  id="atencion-observaciones"
                  as="textarea"
                  rows={2}
                  value={formulario.observaciones}
                  onChange={(e) => setFormulario((f) => ({ ...f, observaciones: e.target.value }))}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label htmlFor="atencion-proximo">Próximo control</Form.Label>
                <Form.Control
                  id="atencion-proximo"
                  type="date"
                  value={formulario.proximoControl}
                  onChange={(e) => setFormulario((f) => ({ ...f, proximoControl: e.target.value }))}
                />
              </Form.Group>
            </Col>
          </Row>
          <div className="mt-3 d-flex flex-wrap gap-2">
            <Button type="submit" variant="primary" size="lg" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar atención'}
            </Button>
            <Button
              type="button"
              variant="outline-secondary"
              onClick={() => setFormulario(CAMPOS_INICIALES)}
              disabled={guardando}
            >
              Limpiar formulario
            </Button>
          </div>
        </Form>
      </section>

      <section className="mb-4" aria-labelledby="historial-titulo">
        <h2 id="historial-titulo" className="h5 mb-3">
          Historial de consultas
        </h2>
        {atenciones.length === 0 ? (
          <p className="text-muted" role="status">
            Aún no hay atenciones registradas en PostgreSQL para este paciente.
          </p>
        ) : (
          <ul className="list-unstyled">
            {atenciones.map((a) => (
              <li key={a.id} className="mb-3">
                <Card className="border-0 shadow-sm">
                  <Card.Body className="py-3">
                    <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                      <span className="fw-semibold">
                        {a.atendidoEn
                          ? new Date(a.atendidoEn).toLocaleString('es-CL')
                          : '—'}
                      </span>
                      <span className="small text-muted">
                        {a.veterinarioNombre || 'Veterinario'}
                      </span>
                    </div>
                    <p className="mb-1 small">
                      <strong>Motivo:</strong> {a.motivo}
                    </p>
                    {a.diagnostico && (
                      <p className="mb-1 small">
                        <strong>Diagnóstico:</strong> {a.diagnostico}
                      </p>
                    )}
                    {a.tratamiento && (
                      <p className="mb-1 small">
                        <strong>Tratamiento:</strong> {a.tratamiento}
                      </p>
                    )}
                    {a.indicaciones && (
                      <p className="mb-0 small text-secondary">{a.indicaciones}</p>
                    )}
                  </Card.Body>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Row className="g-3 mb-4">
        <Col md={6}>
          <section aria-labelledby="tratamientos-titulo">
            <h2 id="tratamientos-titulo" className="h6 text-muted">
              Tratamientos (desde historial)
            </h2>
            {tratamientos.length === 0 ? (
              <p className="small text-muted mb-0">Sin tratamientos registrados.</p>
            ) : (
              <ul className="small mb-0">
                {tratamientos.slice(0, 5).map((t) => (
                  <li key={t.id}>{t.tratamiento}</li>
                ))}
              </ul>
            )}
          </section>
        </Col>
        <Col md={6}>
          <section aria-labelledby="proximos-titulo">
            <h2 id="proximos-titulo" className="h6 text-muted">
              Próximos controles
            </h2>
            {proximosControles.length === 0 ? (
              <p className="small text-muted mb-0">Sin controles programados.</p>
            ) : (
              <ul className="small mb-0">
                {proximosControles.map((p) => (
                  <li key={p.id}>
                    {p.proximoControl} — {p.motivo}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Col>
      </Row>

      <Button as={Link} to="/veterinario" variant="primary" className="mt-3">
        Volver a mi agenda
      </Button>
      </>
      ) : null}
    </>
  )
}