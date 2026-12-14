import { ESTADOS_CITA, tipoVisualPorEstado } from '../utils/estadosCita'

const ETIQUETA_POR_API = {
  pendiente: ESTADOS_CITA.pendiente,
  confirmada: ESTADOS_CITA.confirmada,
  atendida: ESTADOS_CITA.realizada,
  cancelada: ESTADOS_CITA.cancelada,
}

const API_POR_ETIQUETA = {
  [ESTADOS_CITA.pendiente]: 'pendiente',
  [ESTADOS_CITA.confirmada]: 'confirmada',
  [ESTADOS_CITA.realizada]: 'atendida',
  [ESTADOS_CITA.cancelada]: 'cancelada',
  pendiente: 'pendiente',
  confirmada: 'confirmada',
  atendida: 'atendida',
  cancelada: 'cancelada',
}

export function estadoVisibleDesdeApi(estado) {
  return ETIQUETA_POR_API[estado] || estado
}

export function estadoApiDesdeVisible(estado) {
  return API_POR_ETIQUETA[estado] || null
}

function partesLocales(valor) {
  const fecha = valor instanceof Date ? valor : new Date(valor)
  if (Number.isNaN(fecha.getTime())) {
    return { fecha: '', hora: '' }
  }

  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  const horas = String(fecha.getHours()).padStart(2, '0')
  const minutos = String(fecha.getMinutes()).padStart(2, '0')

  return {
    fecha: `${fecha.getFullYear()}-${mes}-${dia}`,
    hora: `${horas}:${minutos}`,
  }
}

/** Une la fecha y la hora del formulario en un instante ISO. */
export function fechaHoraLocalAIso(fecha, hora) {
  if (!fecha || !hora) {
    return null
  }

  const horaCompleta = hora.length === 5 ? `${hora}:00` : hora
  const local = new Date(`${fecha}T${horaCompleta}`)
  if (Number.isNaN(local.getTime())) {
    return null
  }

  return local.toISOString()
}

export function citaDesdeApi(fila) {
  const cuando = partesLocales(fila.fechaHora)
  const estado = estadoVisibleDesdeApi(fila.estado)
  const precio = Number(fila.precio) || 0

  return {
    id: fila.id,
    clienteId: fila.clienteId,
    mascotaId: fila.mascotaId,
    nombreMascota: fila.mascotaNombre || '',
    especie: fila.mascotaEspecie || '',
    raza: fila.mascotaRaza || '',
    servicioId: fila.servicioId,
    codigoServicio: fila.servicioId,
    servicio: fila.servicioNombre || '',
    veterinarioId: fila.veterinarioId || null,
    veterinarioNombre: fila.veterinarioNombre || '',
    duracionMin: Number(fila.duracionMin) || null,
    fecha: cuando.fecha,
    hora: cuando.hora,
    fechaHora: fila.fechaHora,
    motivo: fila.motivo || '',
    observaciones: fila.motivo || '',
    correoDueno: (fila.clienteCorreo || '').toLowerCase(),
    tutorCorreo: (fila.clienteCorreo || '').toLowerCase(),
    nombreDueno: fila.clienteNombre || '',
    telefono: '',
    precioEstimado: precio,
    precio,
    estado,
    estadoApi: fila.estado,
    tipo: tipoVisualPorEstado(estado),
    propuestaFecha: '',
    propuestaHora: '',
  }
}
