import { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Form from 'react-bootstrap/Form'

import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import TablaCitas from '../components/organisms/TablaCitas'
import { enlacesAdmin } from '../constants/navegacionPaneles'
import { useCitas } from '../context/CitasContext'
import { useTituloPagina } from '../hooks/useTitulodePagina'
import { listarVeterinarios } from '../services/usuariosService'
import { validarPropuestaHorario } from '../utils/citasEstados'
import { ESTADOS_CITA } from '../utils/estadosCita'

export default function AdminCitasPage() {
  useTituloPagina('Admin citas')
  const { citas, cambiarEstado, proponerHorario, eliminar } = useCitas()
  const [mensaje, setMensaje] = useState('')
  const [veterinarios, setVeterinarios] = useState([])
  const [veterinarioId, setVeterinarioId] = useState('')

  useEffect(() => {
    let vigente = true
    listarVeterinarios().then((resultado) => {
      if (!vigente) {
        return
      }
      setVeterinarios(resultado.veterinarios || [])
    })
    return () => {
      vigente = false
    }
  }, [])

  return (
    <PlantillaAdmin titulo="Gestión de citas" enlaces={enlacesAdmin}>
      {mensaje && (
        <Alert variant="info" dismissible onClose={() => setMensaje('')}>
          {mensaje}
        </Alert>
      )}

      <Form.Group className="mb-3" style={{ maxWidth: 420 }}>
        <Form.Label>Veterinario para confirmar</Form.Label>
        <Form.Select
          value={veterinarioId}
          onChange={(e) => setVeterinarioId(e.target.value)}
        >
          <option value="">Selecciona un veterinario...</option>
          {veterinarios.map((vet) => (
            <option key={vet.id} value={vet.id}>
              {vet.nombre}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <TablaCitas
        citas={citas}
        modo="admin"
        onConfirmar={async (id) => {
          if (!veterinarioId) {
            setMensaje('Selecciona un veterinario antes de confirmar.')
            return
          }
          const resultado = await cambiarEstado(id, ESTADOS_CITA.confirmada, {
            veterinarioId,
          })
          setMensaje(resultado.ok ? 'Cita confirmada.' : resultado.error)
        }}
        onProponer={async (id, fecha, hora) => {
          const validacion = validarPropuestaHorario(fecha, hora)
          if (!validacion.ok) {
            setMensaje(validacion.error)
            return
          }
          const resultado = await proponerHorario(id, fecha, hora)
          setMensaje(resultado.ok ? 'Propuesta registrada.' : resultado.error)
        }}
        onEliminar={async (id) => {
          const resultado = await eliminar(id)
          setMensaje(
            resultado.ok
              ? 'La cita quedó cancelada. La API conserva el historial.'
              : resultado.error,
          )
        }}
      />
    </PlantillaAdmin>
  )
}
