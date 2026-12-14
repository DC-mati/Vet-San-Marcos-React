import Card from 'react-bootstrap/Card'
import Button from 'react-bootstrap/Button'

import EtiquetaEstadoCita from '../atoms/EtiquetaEstadoCita'
import { ETIQUETA_DIA } from '../../utils/validarJornadaClinica'

function etiquetaFechaCorta(fechaIso) {
  const d = new Date(`${fechaIso}T12:00:00`)
  if (Number.isNaN(d.getTime())) {
    return fechaIso
  }
  const dia = ETIQUETA_DIA[d.getDay()] || ''
  return `${dia.slice(0, 3)} ${fechaIso.slice(8, 10)}/${fechaIso.slice(5, 7)}`
}

function TarjetaCitaCompacta({ cita, onAbrir }) {
  return (
    <Card className="mb-2 border-0 shadow-sm">
      <Card.Body className="py-2 px-3">
        <div className="d-flex justify-content-between gap-2 align-items-start">
          <button
            type="button"
            className="btn btn-link p-0 text-start text-decoration-none flex-grow-1"
            onClick={() => onAbrir(cita)}
          >
            <span className="fw-semibold d-block">{cita.hora}</span>
            <span className="small text-body">{cita.nombreMascota}</span>
            <span className="small text-muted d-block">{cita.servicio}</span>
          </button>
          <EtiquetaEstadoCita estado={cita.estado} tipo={cita.tipo} />
        </div>
        {cita.veterinarioNombre && (
          <p className="small text-muted mb-0 mt-1">Dr(a). {cita.veterinarioNombre}</p>
        )}
        {cita.duracionMin && (
          <p className="small text-muted mb-0">{cita.duracionMin} min</p>
        )}
      </Card.Body>
    </Card>
  )
}

export function ListaCitasRecepcionMovil({ citas, onAbrir, mensajeVacio }) {
  if (!citas.length) {
    return (
      <p className="text-center text-muted py-4" role="status">
        {mensajeVacio}
      </p>
    )
  }

  const porFecha = new Map()
  citas.forEach((c) => {
    if (!porFecha.has(c.fecha)) {
      porFecha.set(c.fecha, [])
    }
    porFecha.get(c.fecha).push(c)
  })

  return (
    <div className="d-md-none">
      {[...porFecha.entries()].map(([fecha, lista]) => (
        <section key={fecha} className="mb-4" aria-label={`Citas del ${fecha}`}>
          <h3 className="h6 text-muted mb-2">{etiquetaFechaCorta(fecha)}</h3>
          {lista
            .sort((a, b) => `${a.hora}`.localeCompare(`${b.hora}`))
            .map((c) => (
              <TarjetaCitaCompacta key={c.id} cita={c} onAbrir={onAbrir} />
            ))}
        </section>
      ))}
    </div>
  )
}

export default function AgendaRecepcionCalendario({
  modoVista,
  diasSemana,
  citasPorDia,
  fechaDia,
  onAbrir,
  onCambiarSemana,
  mensajeVacio,
}) {
  if (modoVista === 'dia') {
    const lista = citasPorDia.get(fechaDia) || []
    return (
      <div className="d-none d-md-block" aria-label="Agenda del día">
        <h3 className="h6 mb-3">Día {fechaDia}</h3>
        {!lista.length ? (
          <p className="text-muted">{mensajeVacio}</p>
        ) : (
          lista.map((c) => <TarjetaCitaCompacta key={c.id} cita={c} onAbrir={onAbrir} />)
        )}
      </div>
    )
  }

  return (
    <div className="d-none d-md-block" aria-label="Agenda semanal">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h3 className="h6 mb-0">Semana desde {diasSemana[0]}</h3>
        <div className="btn-group btn-group-sm">
          <Button type="button" variant="outline-secondary" onClick={() => onCambiarSemana(-7)}>
            ◀ Semana anterior
          </Button>
          <Button type="button" variant="outline-secondary" onClick={() => onCambiarSemana(7)}>
            Semana siguiente ▶
          </Button>
        </div>
      </div>
      <div className="row g-2">
        {diasSemana.map((fecha) => {
          const lista = citasPorDia.get(fecha) || []
          return (
            <div key={fecha} className="col-lg col-md-4 col-6">
              <Card className="h-100 border-0 shadow-sm">
                <Card.Header className="py-2 small fw-semibold bg-light">
                  {etiquetaFechaCorta(fecha)}
                </Card.Header>
                <Card.Body className="p-2" style={{ minHeight: 120 }}>
                  {lista.length === 0 ? (
                    <p className="small text-muted mb-0">Sin citas</p>
                  ) : (
                    lista.map((c) => (
                      <TarjetaCitaCompacta key={c.id} cita={c} onAbrir={onAbrir} />
                    ))
                  )}
                </Card.Body>
              </Card>
            </div>
          )
        })}
      </div>
    </div>
  )
}