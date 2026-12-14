import { useCallback, useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Form from 'react-bootstrap/Form'
import Table from 'react-bootstrap/Table'

import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import { enlacesAdmin } from '../constants/navegacionPaneles'
import { useTituloPagina } from '../hooks/useTitulodePagina'
import {
  cambiarEstadoMensajeContacto,
  listarMensajesContacto,
} from '../services/contactoService'

const FILTROS_ESTADO = [
  { valor: '', etiqueta: 'Todos los estados' },
  { valor: 'nuevo', etiqueta: 'Nuevo' },
  { valor: 'leido', etiqueta: 'Leído' },
  { valor: 'respondido', etiqueta: 'Respondido' },
  { valor: 'archivado', etiqueta: 'Archivado' },
]

const ETIQUETA_ESTADO = {
  nuevo: 'Nuevo',
  leido: 'Leído',
  respondido: 'Respondido',
  archivado: 'Archivado',
}

function formatearFecha(iso) {
  if (!iso) {
    return '—'
  }
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) {
    return '—'
  }
  return fecha.toLocaleString('es-CL', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

export default function AdminContactoPage() {
  useTituloPagina('Mensajes de contacto')
  const [mensajes, setMensajes] = useState([])
  const [filtroEstado, setFiltroEstado] = useState('')
  const [cargando, setCargando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [total, setTotal] = useState(0)

  const recargar = useCallback(async () => {
    setCargando(true)
    setErrorCarga('')
    const resultado = await listarMensajesContacto({
      pagina: 1,
      limite: 50,
      estado: filtroEstado || undefined,
    })
    setMensajes(resultado.mensajes || [])
    setTotal(resultado.paginacion?.total ?? resultado.mensajes?.length ?? 0)
    setErrorCarga(resultado.ok ? '' : (resultado.error || 'No se pudieron cargar los mensajes.'))
    setCargando(false)
  }, [filtroEstado])

  useEffect(() => {
    recargar()
  }, [recargar])

  const actualizarEstado = async (id, estado) => {
    setMensaje('')
    const resultado = await cambiarEstadoMensajeContacto(id, estado)
    if (!resultado.ok) {
      setMensaje(resultado.error)
      return
    }
    setMensaje('Estado del mensaje actualizado.')
    await recargar()
  }

  return (
    <PlantillaAdmin
      titulo="Mensajes de contacto"
      descripcion="Consultas enviadas desde el formulario público. Solo administradores."
      enlaces={enlacesAdmin}
    >
      {errorCarga && <Alert variant="warning">{errorCarga}</Alert>}
      {mensaje && (
        <Alert variant="info" dismissible onClose={() => setMensaje('')}>
          {mensaje}
        </Alert>
      )}
      {cargando && <p className="text-secondary">Cargando mensajes...</p>}

      <Form.Group className="mb-3" style={{ maxWidth: 320 }}>
        <Form.Label>Filtrar por estado</Form.Label>
        <Form.Select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          {FILTROS_ESTADO.map((op) => (
            <option key={op.valor || 'todos'} value={op.valor}>
              {op.etiqueta}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <p className="text-secondary small">
        {total} mensaje{total === 1 ? '' : 's'} en esta vista.
      </p>

      {!cargando && !mensajes.length && !errorCarga && (
        <p className="text-secondary">No hay mensajes para el filtro seleccionado.</p>
      )}

      {mensajes.length > 0 && (
        <div className="table-responsive">
          <Table striped hover className="align-middle">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Asunto</th>
                <th>Mensaje</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {mensajes.map((fila) => (
                <tr key={fila.id}>
                  <td className="text-nowrap">{formatearFecha(fila.creadoEn)}</td>
                  <td>{fila.nombre}</td>
                  <td>{fila.correo}</td>
                  <td>{fila.asunto}</td>
                  <td style={{ maxWidth: 280 }}>
                    <span className="d-inline-block text-truncate w-100" title={fila.mensaje}>
                      {fila.mensaje}
                    </span>
                  </td>
                  <td style={{ minWidth: 160 }}>
                    <Form.Select
                      size="sm"
                      aria-label={`Estado del mensaje de ${fila.nombre}`}
                      value={fila.estado}
                      onChange={(e) => actualizarEstado(fila.id, e.target.value)}
                    >
                      {FILTROS_ESTADO.filter((op) => op.valor).map((op) => (
                        <option key={op.valor} value={op.valor}>
                          {op.etiqueta}
                        </option>
                      ))}
                    </Form.Select>
                    <span className="small text-secondary d-block mt-1">
                      {ETIQUETA_ESTADO[fila.estado] || fila.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </PlantillaAdmin>
  )
}