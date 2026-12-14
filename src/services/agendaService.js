import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'

export async function obtenerJornadaClinica() {
  try {
    const { data } = await clienteAxios.get('/agenda/jornada-clinica')
    return {
      ok: true,
      jornadas: data.jornadas || [],
      pausas: data.pausas || [],
      cierresExcepcionales: data.cierresExcepcionales || [],
      sinMigracion: data.codigo === 'AGENDA_SIN_MIGRACION',
      zonaHoraria: data.zonaHoraria || 'America/Santiago',
    }
  } catch (error) {
    const estado = error?.response?.status
    if (estado === 503) {
      return {
        ok: false,
        sinMigracion: true,
        jornadas: [],
        pausas: [],
        cierresExcepcionales: [],
        error:
          'La base de datos aún no tiene las tablas de agenda. Aplica la migración 04 en un entorno autorizado.',
      }
    }
    return {
      ok: false,
      error: mensajeDeError(error),
      jornadas: [],
      pausas: [],
      cierresExcepcionales: [],
    }
  }
}

export async function guardarJornadaClinica({ jornadas, pausas, cierresExcepcionales }) {
  try {
    const { data } = await clienteAxios.put('/agenda/jornada-clinica', {
      jornadas,
      pausas,
      cierresExcepcionales,
    })
    return { ok: true, data }
  } catch (error) {
    const errores = error?.response?.data?.errores
    return {
      ok: false,
      error: error?.response?.data?.error || mensajeDeError(error),
      errores: Array.isArray(errores) ? errores : undefined,
    }
  }
}