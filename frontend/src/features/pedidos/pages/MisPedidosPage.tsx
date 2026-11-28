import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoError from '../../../shared/components/EstadoError'
import EstadoVacio from '../../../shared/components/EstadoVacio'
import Paginacion from '../../../shared/components/Paginacion'
import BadgeEstado from '../../../shared/ui/BadgeEstado'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import { formatearFecha, formatearPrecio } from '../../../shared/utils/formato'
import { useCancelarPedido, usePedidos } from '../hooks/usePedidos'

const LIMITE = 5

export default function MisPedidosPage() {
  const [pagina, setPagina] = useState(0)
  const [error, setError] = useState('')
  const pedidos = usePedidos({ skip: pagina * LIMITE, limit: LIMITE })
  const cancelar = useCancelarPedido()

  const cancelarPedido = async (id: number) => {
    setError('')
    try {
      await cancelar.mutateAsync(id)
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  if (pedidos.isLoading) return <p className="text-slate-500">Cargando pedidos...</p>
  if (pedidos.isError) return <EstadoError mensaje={handleApiError(pedidos.error)} onReintentar={pedidos.refetch} />
  if (!pedidos.data || pedidos.data.items.length === 0) return <EstadoVacio mensaje="Todavía no hiciste pedidos." />

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Mis pedidos</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <div className="space-y-4">
        {pedidos.data.items.map((pedido) => (
          <Card key={pedido.id}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold">Pedido #{pedido.id}</p>
                <p className="text-xs text-slate-500">{formatearFecha(pedido.created_at)}</p>
              </div>
              <BadgeEstado estado={pedido.estado} />
              <p className="font-bold">{formatearPrecio(pedido.total)}</p>
            </div>
            <ul className="mb-2 text-sm text-slate-600">
              {pedido.items.map((item) => (
                <li key={item.producto_id}>
                  {item.cantidad} x {item.nombre_producto} · {formatearPrecio(item.subtotal)}
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500">
              {pedido.direccion_entrega} · {pedido.forma_pago}
            </p>
            {pedido.estado === 'PENDIENTE' && (
              <Button variante="peligro" className="mt-3" onClick={() => cancelarPedido(pedido.id)}>
                Cancelar pedido
              </Button>
            )}
          </Card>
        ))}
      </div>
      <Paginacion pagina={pagina} total={pedidos.data.total} limite={LIMITE} onCambiar={setPagina} />
    </div>
  )
}
