/** Datos públicos de un usuario, sin contraseña ni token. */
export function usuarioDesdeApi(usuario) {
  if (!usuario) {
    return null
  }

  return {
    id: usuario.id,
    clienteId: usuario.clienteId ?? usuario.cliente_id ?? null,
    nombre: usuario.nombre || '',
    correo: (usuario.correo || '').toLowerCase(),
    rol: usuario.rol,
    activo: usuario.activo !== false,
    creadoEn: usuario.creadoEn || usuario.creado_en || null,
    origen: 'Cuenta registrada',
    editable: true,
  }
}
