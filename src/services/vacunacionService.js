import clienteAxios from '../api/clienteAxios'
import { mensajeDeError } from '../api/erroresApi'

function fallo(error) {
  return { ok: false, error: mensajeDeError(error) }
}

export async function listarVacunasMascota(mascotaId) {
  try {
    const { data } = await clienteAxios.get(`/mascotas/${mascotaId}/vacunas`)
    return {
      ok: true,
      historial: data.historial || [],
      ultimaVacuna: data.ultimaVacuna || null,
      proximasRegistradas: data.proximasRegistradas || [],
    }
  } catch (error) {
    return { ...fallo(error), historial: [], proximasRegistradas: [] }
  }
}

export async function registrarVacuna(mascotaId, cuerpo) {
  try {
    const { data } = await clienteAxios.post(`/mascotas/${mascotaId}/vacunas`, cuerpo)
    return { ok: true, vacuna: data }
  } catch (error) {
    return fallo(error)
  }
}

export async function listarProximasVacunas(limite = 30) {
  try {
    const { data } = await clienteAxios.get('/vacunas/proximas', { params: { limite } })
    return { ok: true, ...data }
  } catch (error) {
    return fallo(error)
  }
}

export async function listarCitasVacunacionTecnico() {
  try {
    const { data } = await clienteAxios.get('/tecnico/vacunacion/citas')
    return { ok: true, citas: Array.isArray(data) ? data : [] }
  } catch (error) {
    return { ...fallo(error), citas: [] }
  }
}

export function etiquetaEstadoProxima(estado) {
  if (estado === 'vencida') {
    return { texto: 'Vencida', variante: 'danger' }
  }
  if (estado === 'proxima') {
    return { texto: 'Próxima', variante: 'warning' }
  }
  return { texto: 'Sin próxima fecha', variante: 'secondary' }
}