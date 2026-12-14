import { enlacesPanelDueno } from './enlacesDueno'

/** Etiquetas legibles para cada rol interno. */
export const etiquetaRol = {
  admin: 'Administrador',
  recepcion: 'Recepcionista',
  cliente: 'Dueño de mascota',
  veterinario: 'Veterinario',
  tecnico: 'Técnico veterinario',
}

export const enlacePerfil = { to: '/perfil', texto: 'Mi perfil' }

export const enlacesAdmin = [
  { to: '/admin', texto: 'Dashboard' },
  enlacePerfil,
  { to: '/admin/horarios', texto: 'Horarios de atención' },
  { to: '/admin/servicios', texto: 'Servicios' },
  { to: '/admin/citas', texto: 'Citas' },
  { to: '/admin/inventario', texto: 'Inventario' },
  { to: '/admin/usuarios', texto: 'Usuarios' },
  { to: '/admin/contacto', texto: 'Contacto' },
  { to: '/admin/reportes', texto: 'Reportes' },
  { to: '/admin/recepcion', texto: 'Recepción' },
]

export const enlacesRecepcion = [
  { to: '/recepcion', texto: 'Gestión de citas' },
  { to: '/recepcion/pacientes', texto: 'Pacientes' },
  enlacePerfil,
]

export const enlacesVeterinario = [
  { to: '/veterinario', texto: 'Mi agenda' },
  enlacePerfil,
]

export const enlacesTecnico = [
  { to: '/tecnico', texto: 'Apoyo operativo' },
  enlacePerfil,
]

export function enlacesDePanel(rol) {
  if (rol === 'admin') return enlacesAdmin
  if (rol === 'recepcion') return enlacesRecepcion
  if (rol === 'veterinario') return enlacesVeterinario
  if (rol === 'tecnico') return enlacesTecnico
  return enlacesPanelDueno
}
