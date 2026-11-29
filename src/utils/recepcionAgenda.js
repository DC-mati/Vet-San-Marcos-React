import { ESTADOS_CITA } from './estadosCita'
import { citaEnFechaIso, fechaIsoHoy } from './fechasCita'
import { ordenarCitasRecepcion } from './citasEstados'

export function inicioSemanaDesde(fechaIso) {
  const base = fechaIso || fechaIsoHoy()
  const d = new Date(`${base}T12:00:00`)
  if (Number.isNaN(d.getTime())) {
    return base
  }
  const dia = d.getDay()
  const ajuste = dia === 0 ? -6 : 1 - dia
  d.setDate(d.getDate() + ajuste)
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const diaNum = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${diaNum}`
}

export function diasSemanaDesde(inicioIso) {
  const resultado = []
  const d = new Date(`${inicioIso}T12:00:00`)
  for (let i = 0; i < 7; i += 1) {
    const mes = String(d.getMonth() + 1).padStart(2, '0')
    const dia = String(d.getDate()).padStart(2, '0')
    resultado.push(`${d.getFullYear()}-${mes}-${dia}`)
    d.setDate(d.getDate() + 1)
  }
  return resultado
}

export function metricasRecepcion(citas) {
  const hoy = fechaIsoHoy()
  const ahora = Date.now()

  const activasFuturas = citas.filter((c) => {
    if (c.estado === ESTADOS_CITA.cancelada || c.estado === ESTADOS_CITA.realizada) {
      return false
    }
    const t = new Date(c.fechaHora || `${c.fecha}T${c.hora}`).getTime()
    return !Number.isNaN(t) && t >= ahora
  })

  return {
    hoy: citas.filter((c) => citaEnFechaIso(c, hoy)).length,
    pendientes: citas.filter((c) => c.estado === ESTADOS_CITA.pendiente).length,
    confirmadas: citas.filter((c) => c.estado === ESTADOS_CITA.confirmada).length,
    canceladas: citas.filter((c) => c.estado === ESTADOS_CITA.cancelada).length,
    proximas: activasFuturas.length,
  }
}

export function filtrarCitasRecepcion(citas, filtros) {
  const {
    estado = 'todas',
    veterinarioId = '',
    servicioId = '',
    textoBusqueda = '',
    fechaDia = '',
    diasSemana = [],
  } = filtros

  let base = [...citas]

  if (estado !== 'todas') {
    base = base.filter((c) => c.estado === estado)
  }
  if (veterinarioId) {
    base = base.filter((c) => c.veterinarioId === veterinarioId)
  }
  if (servicioId) {
    base = base.filter((c) => c.servicioId === servicioId)
  }
  if (fechaDia) {
    base = base.filter((c) => citaEnFechaIso(c, fechaDia))
  } else if (diasSemana.length > 0) {
    base = base.filter((c) => diasSemana.some((d) => citaEnFechaIso(c, d)))
  }

  const q = (textoBusqueda || '').trim().toLowerCase()
  if (q) {
    base = base.filter((c) => {
      const trozos = [
        c.nombreMascota,
        c.nombreDueno,
        c.correoDueno,
        c.servicio,
        c.motivo,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return trozos.includes(q)
    })
  }

  return ordenarCitasRecepcion(base)
}

export function agruparPorFecha(citas) {
  const map = new Map()
  citas.forEach((c) => {
    const clave = c.fecha
    if (!clave) {
      return
    }
    if (!map.has(clave)) {
      map.set(clave, [])
    }
    map.get(clave).push(c)
  })
  map.forEach((lista, fecha) => {
    map.set(
      fecha,
      lista.sort((a, b) => `${a.hora}`.localeCompare(`${b.hora}`)),
    )
  })
  return map
}