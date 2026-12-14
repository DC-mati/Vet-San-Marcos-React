import { rutasCitaDueno } from './rutasDuenoCita'

/** Navegación lateral del panel del dueño de mascota. */
export const enlacesPanelDueno = [
  { to: '/dueno', texto: 'Mi panel' },
  { to: '/perfil', texto: 'Mi perfil' },
  { to: '/dueno/mis-mascotas', texto: 'Mis mascotas' },
  { to: rutasCitaDueno.formulario, texto: 'Solicitar cita' },
  { to: '/dueno/mis-citas', texto: 'Mis citas' },
  { to: '/dueno/catalogo', texto: 'Catálogo' },
]
