import type { ColumnDef } from '@tanstack/react-table'
import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import DataTable from '../../../shared/components/DataTable'
import EstadoError from '../../../shared/components/EstadoError'
import BadgeEstado from '../../../shared/ui/BadgeEstado'
import Button from '../../../shared/ui/Button'
import { estiloCampo } from '../../../shared/ui/Input'
import { formatearFecha, formatearPrecio } from '../../../shared/utils/formato'
import { useCambiarEstadoPedido, usePedidos } from '../hooks/usePedidos'
import { ESTADOS, SIGUIENTE_ESTADO } from '../types/pedido'
import type { EstadoPedido, Pedido } from '../types/pedido'

export default function AdminPedidosPage() {
  const [estado, setEstado] = useState('')
  const [error, setError] = useState('')
  const pedidos = usePedidos({ skip: 0, limit: 100, estado: estado ? (estado as EstadoPedido) : undefined })
  const cambiarEstado = useCambiarEstadoPedido()

  const cambiar = async (id: number, nuevo: EstadoPedido) => {
    setError('')
    try {
      await cambiarEstado.mutateAsync({ id, estado: nuevo })
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  const columnas: ColumnDef<Pedido>[] = [
    { header: '#', accessorKey: 'id' },
    { header: 'Usuario', accessorKey: 'usuario_id' },
    { header: 'Fecha', cell: ({ row }) => formatearFecha(row.original.created_at) },
    { header: 'Total', cell: ({ row }) => formatearPrecio(row.original.total) },
    { header: 'Estado', cell: ({ row }) => <BadgeEstado estado={row.original.estado} /> },
    {
      header: 'Acciones',
      cell: ({ row }) => {
        const pedido = row.original
        const siguiente = SIGUIENTE_ESTADO[pedido.estado]
        return (
          <div className="flex gap-2">
            {siguiente && <Button onClick={() => cambiar(pedido.id, siguiente)}>Pasar a {siguiente.replace('_', ' ')}</Button>}
            {siguiente && (
              <Button variante="peligro" onClick={() => cambiar(pedido.id, 'CANCELADO')}>
                Cancelar
              </Button>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Pedidos</h1>
        <select className={`${estiloCampo} max-w-xs`} value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {e.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {pedidos.isLoading && <p className="text-slate-500">Cargando pedidos...</p>}
      {pedidos.isError && <EstadoError mensaje={handleApiError(pedidos.error)} onReintentar={pedidos.refetch} />}
      {pedidos.data && <DataTable data={pedidos.data.items} columns={columnas} />}
    </div>
  )
}
