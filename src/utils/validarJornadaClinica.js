export const ETIQUETA_DIA = {
  0: 'Domingo',
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
}

export const ORDEN_DIAS_SEMANA = [1, 2, 3, 4, 5, 6, 0]

export function horaCorta(valor) {
  if (!valor) {
    return ''
  }
  return String(valor).slice(0, 5)
}

function minutosDesdeMedianoche(hora) {
  if (!hora) {
    return null
  }
  const [h, m] = String(hora).trim().slice(0, 5).split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) {
    return null
  }
  return h * 60 + m
}

function pausasSeSolapan(aInicio, aFin, bInicio, bFin) {
  return aInicio < bFin && bInicio < aFin
}

export function crearJornadaInicialVacia() {
  return ORDEN_DIAS_SEMANA.map((diaSemana) => ({
    diaSemana,
    activo: false,
    horaApertura: '09:00',
    horaCierre: '18:00',
  }))
}

export function validarJornadaClinica({ jornadas, pausas, cierresExcepcionales }) {
  const errores = {}

  if (!Array.isArray(jornadas) || jornadas.length === 0) {
    return { ok: false, general: 'Debes configurar al menos un día.' }
  }

  const porDia = new Map(jornadas.map((j) => [j.diaSemana, j]))

  jornadas.forEach((j) => {
    const etiqueta = ETIQUETA_DIA[j.diaSemana] || 'Día'
    const activo = j.activo !== false
    const apertura = minutosDesdeMedianoche(j.horaApertura)
    const cierre = minutosDesdeMedianoche(j.horaCierre)

    if (activo) {
      if (apertura === null || cierre === null) {
        errores[`dia-${j.diaSemana}`] = `${etiqueta}: horario inválido.`
      } else if (cierre <= apertura) {
        errores[`dia-${j.diaSemana}`] = `${etiqueta}: la apertura debe ser anterior al cierre.`
      }
    }
  })

  const pausasPorDia = new Map()
  ;(pausas || []).forEach((p, indice) => {
    const etiqueta = ETIQUETA_DIA[p.diaSemana] || 'Día'
    const jornada = porDia.get(p.diaSemana)
    if (!jornada || jornada.activo === false) {
      errores[`pausa-${indice}`] = `${etiqueta}: no puedes poner descanso en un día cerrado.`
      return
    }

    const inicio = minutosDesdeMedianoche(p.horaInicio)
    const fin = minutosDesdeMedianoche(p.horaFin)
    const apertura = minutosDesdeMedianoche(jornada.horaApertura)
    const cierre = minutosDesdeMedianoche(jornada.horaCierre)

    if (fin === null || inicio === null || fin <= inicio) {
      errores[`pausa-${indice}`] = `${etiqueta}: revisa el rango del descanso.`
      return
    }
    if (inicio < apertura || fin > cierre) {
      errores[`pausa-${indice}`] = `${etiqueta}: el descanso debe quedar dentro de la jornada.`
      return
    }

    const previas = pausasPorDia.get(p.diaSemana) || []
    if (previas.some((e) => pausasSeSolapan(e.inicio, e.fin, inicio, fin))) {
      errores[`pausa-${indice}`] = `${etiqueta}: los descansos no pueden solaparse.`
    }
    previas.push({ inicio, fin })
    pausasPorDia.set(p.diaSemana, previas)
  })

  ;(cierresExcepcionales || []).forEach((c, indice) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test((c.fecha || '').trim())) {
      errores[`cierre-${indice}`] = 'Usa fecha válida (AAAA-MM-DD).'
    }
  })

  const claves = Object.keys(errores)
  if (claves.length > 0) {
    return { ok: false, errores, general: errores[claves[0]] }
  }

  const hayDiaActivo = jornadas.some((j) => j.activo !== false)
  if (!hayDiaActivo) {
    return {
      ok: false,
      general: 'Activa al menos un día de atención o los clientes no verán horarios.',
    }
  }

  return { ok: true }
}

export function jornadaDesdeApi(filas) {
  if (!Array.isArray(filas) || filas.length === 0) {
    return crearJornadaInicialVacia()
  }

  const map = new Map(
    filas.map((f) => [
      Number(f.dia_semana),
      {
        diaSemana: Number(f.dia_semana),
        activo: f.activo !== false,
        horaApertura: horaCorta(f.hora_apertura),
        horaCierre: horaCorta(f.hora_cierre),
      },
    ]),
  )

  return ORDEN_DIAS_SEMANA.map(
    (dia) =>
      map.get(dia) || {
        diaSemana: dia,
        activo: false,
        horaApertura: '09:00',
        horaCierre: '18:00',
      },
  )
}

export function pausasDesdeApi(filas) {
  if (!Array.isArray(filas)) {
    return []
  }
  return filas.map((p, indice) => ({
    idLocal: `p-${indice}-${p.dia_semana}`,
    diaSemana: Number(p.dia_semana),
    horaInicio: horaCorta(p.hora_inicio),
    horaFin: horaCorta(p.hora_fin),
  }))
}