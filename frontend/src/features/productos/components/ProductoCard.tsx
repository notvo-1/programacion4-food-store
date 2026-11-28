import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import { formatearPrecio } from '../../../shared/utils/formato'
import type { Producto } from '../types/producto'

interface ProductoCardProps {
  producto: Producto
  onAgregar: (producto: Producto) => void
}

export default function ProductoCard({ producto, onAgregar }: ProductoCardProps) {
  const sinStock = !producto.disponible || producto.stock === 0
  return (
    <Card className="flex flex-col">
      {producto.imagen_url && (
        <img src={producto.imagen_url} alt={producto.nombre} className="mb-3 h-36 w-full rounded-lg bg-slate-100 object-cover" />
      )}
      <p className="text-xs font-semibold uppercase text-emerald-700">{producto.categoria.nombre}</p>
      <h3 className="font-bold">{producto.nombre}</h3>
      <p className="mb-2 flex-1 text-sm text-slate-500">{producto.descripcion}</p>
      <p className="text-lg font-bold">{formatearPrecio(producto.precio_base)}</p>
      <p className="mb-3 text-xs text-slate-500">{sinStock ? 'Sin stock' : `Stock: ${producto.stock}`}</p>
      <Button disabled={sinStock} onClick={() => onAgregar(producto)}>
        Agregar al carrito
      </Button>
    </Card>
  )
}
