/**
 * La tabla servicios no guarda categoría ni especie.
 * Se completa una categoría de presentación para que el catálogo actual siga agrupando.
 */
export const CATEGORIA_CATALOGO = 'Servicios clínicos'

export function servicioDesdeApi(fila) {
  const id = fila.id
  const duracionMin = Number(fila.duracionMin)
  const descripcion = fila.descripcion || ''

  return {
    id,
    codigo: id,
    referencia: String(id || '').slice(0, 8),
    nombre: fila.nombre || '',
    descripcion,
    observaciones: descripcion,
    categoria: CATEGORIA_CATALOGO,
    especie: 'No indicada',
    precio: Number(fila.precio) || 0,
    duracionMin,
    duracion: Number.isFinite(duracionMin) ? `${duracionMin} min` : '',
    activo: fila.activo !== false,
    creadoEn: fila.creadoEn || null,
  }
}

export function servicioHaciaApi(datos) {
  const duracionMin = Number(datos.duracionMin)
  const precio = Number(datos.precio)
  const descripcion = (datos.descripcion ?? datos.observaciones ?? '').trim()

  return {
    nombre: (datos.nombre || '').trim(),
    descripcion: descripcion || null,
    precio,
    duracionMin,
    activo: datos.activo !== false,
  }
}
