export function mascotaDesdeApi(fila) {
  const peso = fila.pesoKg === null || fila.pesoKg === undefined || fila.pesoKg === ''
    ? null
    : Number(fila.pesoKg)

  return {
    id: fila.id,
    clienteId: fila.clienteId,
    tutorCorreo: (fila.tutorCorreo || '').toLowerCase(),
    nombre: fila.nombre || '',
    especie: fila.especie || '',
    raza: fila.raza || '',
    sexo: fila.sexo || 'Desconocido',
    peso: peso === null || Number.isNaN(peso) ? '' : String(peso),
    pesoKg: Number.isNaN(peso) ? null : peso,
    fechaNacimiento: fila.fechaNacimiento || null,
    color: fila.color || '',
    microchip: fila.microchip || '',
    activo: fila.activo !== false,
    creadoEn: fila.creadoEn || null,
  }
}
