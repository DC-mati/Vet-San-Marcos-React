import { citaEnFechaIso, fechaIsoHoy } from './fechasCita'
import { listarProximasCitas } from './citasDueno'
import { filtrarCitasRecepcion } from './recepcionAgenda'

export function metricasTecnico(citas, tareas) {
  const hoy = fechaIsoHoy()
  const citasHoy = citas.filter((c) => citaEnFechaIso(c, hoy))
  const tareasLista = tareas || []
  const pendientes = tareasLista.filter((t) => t.estado === 'pendiente').length
  const completadas = tareasLista.filter((t) => t.estado === 'completada').length

  return {
    hoy: citasHoy.length,
    proxima: listarProximasCitas(citas, new Date(), 1)[0] || null,
    procedimientosPendientes: pendientes,
    tareasCompletadas: completadas,
    alertasInventario: 0,
  }
}

export function filtrarAgendaTecnico(citas, filtros) {
  return filtrarCitasRecepcion(citas, {
    ...filtros,
    veterinarioId: '',
  })
}

export function citasVacunacionOProcedimiento(citas) {
  return citas.filter((c) => {
    const nombre = (c.servicio || '').toLowerCase()
    return /vacun|proced|inyec|desparasit/i.test(nombre)
  })
}