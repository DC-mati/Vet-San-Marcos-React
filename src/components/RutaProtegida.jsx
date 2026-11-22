import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { rutaPorRol } from '../services/authService'

// Si no hay sesión, devolvemos al login.
// Si el rol no corresponde, lo enviamos a su propio panel.
// La pantalla solo ordena la navegación: el permiso real lo revisa Express.
export default function RutaProtegida({ rolesPermitidos, children }) {
  const { usuario } = useAuth()
  const location = useLocation()

  const destinoCompleto = `${location.pathname}${location.search}`

  if (!usuario) {
    return (
      <Navigate
        to="/login"
        state={{ desde: destinoCompleto }}
        replace
      />
    )
  }

  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to={rutaPorRol(usuario.rol)} replace />
  }

  return children
}
