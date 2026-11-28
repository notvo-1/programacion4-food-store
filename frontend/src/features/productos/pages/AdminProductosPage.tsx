import type { ColumnDef } from '@tanstack/react-table'
import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import DataTable from '../../../shared/components/DataTable'
import EstadoError from '../../../shared/components/EstadoError'
import Button from '../../../shared/ui/Button'
import { formatearPrecio } from '../../../shared/utils/formato'
import ProductoFormModal from '../components/ProductoFormModal'
import StockModal from '../components/StockModal'
import { useEliminarProducto, useProductos } from '../hooks/useProductos'
import type { Producto } from '../types/producto'

export default function AdminProductosPage() {
  const productos = useProductos({ skip: 0, limit: 100 })
  const eliminar = useEliminarProducto()
  const [formAbierto, setFormAbierto] = useState(false)
  const [stockAbierto, setStockAbierto] = useState(false)
  const [seleccionado, setSeleccionado] = useState<Producto | null>(null)
  const [error, setError] = useState('')

  const abrirForm = (producto: Producto | null) => {
    setSeleccionado(producto)
    setFormAbierto(true)
  }

  const abrirStock = (producto: Producto) => {
    setSeleccionado(producto)
    setStockAbierto(true)
  }

  const borrar = async (id: number) => {
    setError('')
    try {
      await eliminar.mutateAsync(id)
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  const columnas: ColumnDef<Producto>[] = [
    { header: 'Nombre', accessorKey: 'nombre' },
    { header: 'Categoría', cell: ({ row }) => row.original.categoria.nombre },
    { header: 'Precio', cell: ({ row }) => formatearPrecio(row.original.precio_base) },
    { header: 'Stock', accessorKey: 'stock' },
    { header: 'Disponible', cell: ({ row }) => (row.original.disponible ? 'Sí' : 'No') },
    {
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variante="secundario" onClick={() => abrirForm(row.original)}>
            Editar
          </Button>
          <Button variante="secundario" onClick={() => abrirStock(row.original)}>
            Stock
          </Button>
          <Button variante="peligro" onClick={() => borrar(row.original.id)}>
            Dar de baja
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Productos</h1>
        <Button onClick={() => abrirForm(null)}>+ Nuevo producto</Button>
      </div>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {productos.isLoading && <p className="text-slate-500">Cargando productos...</p>}
      {productos.isError && <EstadoError mensaje={handleApiError(productos.error)} onReintentar={productos.refetch} />}
      {productos.data && <DataTable data={productos.data.items} columns={columnas} />}
      {formAbierto && <ProductoFormModal producto={seleccionado} onCerrar={() => setFormAbierto(false)} />}
      {stockAbierto && seleccionado && <StockModal producto={seleccionado} onCerrar={() => setStockAbierto(false)} />}
    </div>
  )
}
