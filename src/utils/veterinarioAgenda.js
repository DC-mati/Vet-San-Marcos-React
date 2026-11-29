import { ESTADOS_CITA } from './estadosCita'
import { citaEnFechaIso, fechaIsoHoy } from './fechasCita'
import { listarProximasCitas } from './citasDueno'
import { filtrarCitasRecepcion } from './recepcionAgenda'

export function metricasVeterinario(citas) {
  const hoy = fechaIsoHoy()
  const activasFuturas = citas.filter((c) => {
    if (c.estado === ESTADOS_CITA.cancelada || c.estado === ESTADOS_CITA.realizada) {
      return false
    }
    const t = new Date(c.fechaHora || `${c.fecha}T${c.hora || '00:00'}`).getTime()
    return !Number.isNaN(t) && t >= Date.now()
  })

  return {
    hoy: citas.filter((c) => citaEnFechaIso(c, hoy)).length,
    pendientes: citas.filter((c) => c.estado === ESTADOS_CITA.pendiente).length,
    confirmadas: citas.filter((c) => c.estado === ESTADOS_CITA.confirmada).length,
    proximas: activasFuturas.length,
  }
}

export function proximaAtencionVeterinario(citas) {
  const ordenadas = listarProximasCitas(citas, new Date(), 50)
  return ordenadas.find((c) => c.estado === ESTADOS_CITA.confirmada)
    || ordenadas[0]
    || null
}

export function filtrarAgendaVeterinario(citas, filtros) {
  return filtrarCitasRecepcion(citas, {
    ...filtros,
    veterinarioId: '',
  })
}

export function citasHoyOrdenadas(citas) {
  const hoy = fechaIsoHoy()
  return citas
    .filter((c) => citaEnFechaIso(c, hoy))
    .sort((a, b) => `${a.hora}`.localeCompare(`${b.hora}`))
}