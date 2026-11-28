import { Link } from 'react-router-dom'
import EstadoVacio from '../../../shared/components/EstadoVacio'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import { formatearPrecio } from '../../../shared/utils/formato'
import { useCartStore } from '../../../store/cartStore'

export default function CarritoPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const quitar = useCartStore((s) => s.quitar)
  const cambiarCantidad = useCartStore((s) => s.cambiarCantidad)
  const vaciar = useCartStore((s) => s.vaciar)

  if (items.length === 0) {
    return (
      <EstadoVacio mensaje="Tu carrito está vacío.">
        <Link to="/" className="mt-3 inline-block font-semibold text-emerald-700">
          Ir al catálogo
        </Link>
      </EstadoVacio>
    )
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Carrito</h1>
      <Card>
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.producto_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-semibold">{item.nombre}</p>
                <p className="text-sm text-slate-500">{formatearPrecio(item.precio_unitario)} c/u</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variante="secundario" onClick={() => cambiarCantidad(item.producto_id, item.cantidad - 1)}>
                  -
                </Button>
                <span className="w-8 text-center">{item.cantidad}</span>
                <Button variante="secundario" onClick={() => cambiarCantidad(item.producto_id, item.cantidad + 1)}>
                  +
                </Button>
              </div>
              <p className="w-28 text-right font-semibold">{formatearPrecio(item.precio_unitario * item.cantidad)}</p>
              <Button variante="peligro" onClick={() => quitar(item.producto_id)}>
                Quitar
              </Button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-lg font-bold">Total: {formatearPrecio(total)}</p>
          <div className="flex gap-2">
            <Button variante="secundario" onClick={vaciar}>
              Vaciar
            </Button>
            <Link to="/checkout">
              <Button>Confirmar pedido</Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
