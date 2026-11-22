import { ESTADOS_CITA } from './estadosCita'

export function puedeConfirmarCita(cita) {
  if (!cita) {
    return false
  }
  return (
    cita.estado === ESTADOS_CITA.pendiente
    || cita.estado === ESTADOS_CITA.propuesta
  )
}

export function puedeProponerHorario() {
  // La API no guarda un horario propuesto. Confirmar o cancelar son las acciones reales.
  return false
}

export function puedeMarcarRealizada(cita) {
  return cita?.estado === ESTADOS_CITA.confirmada
}

/** El dueño, recepción y administración pueden cancelar mientras la cita no esté cerrada. */
export function puedeCancelarCita(cita) {
  if (!cita) {
    return false
  }
  return cita.estado === ESTADOS_CITA.pendiente || cita.estado === ESTADOS_CITA.confirmada
}

/** Prioriza pendientes y luego ordena por fecha. */
export function ordenarCitasRecepcion(citas) {
  const peso = (estado) => {
    if (estado === ESTADOS_CITA.pendiente) {
      return 0
    }
    if (estado === ESTADOS_CITA.propuesta) {
      return 1
    }
    return 2
  }

  return [...citas].sort((a, b) => {
    const pa = peso(a.estado)
    const pb = peso(b.estado)
    if (pa !== pb) {
      return pa - pb
    }
    return `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`)
  })
}
