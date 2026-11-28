import type { ColumnDef } from '@tanstack/react-table'
import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import DataTable from '../../../shared/components/DataTable'
import EstadoError from '../../../shared/components/EstadoError'
import Button from '../../../shared/ui/Button'
import CategoriaFormModal from '../components/CategoriaFormModal'
import { useCategorias, useEliminarCategoria } from '../hooks/useCategorias'
import type { Categoria } from '../types/categoria'

export default function AdminCategoriasPage() {
  const categorias = useCategorias()
  const eliminar = useEliminarCategoria()
  const [modalAbierto, setModalAbierto] = useState(false)
  const [seleccionada, setSeleccionada] = useState<Categoria | null>(null)
  const [error, setError] = useState('')

  const abrir = (categoria: Categoria | null) => {
    setSeleccionada(categoria)
    setModalAbierto(true)
  }

  const borrar = async (id: number) => {
    setError('')
    try {
      await eliminar.mutateAsync(id)
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  const columnas: ColumnDef<Categoria>[] = [
    { header: 'Nombre', accessorKey: 'nombre' },
    { header: 'Descripción', cell: ({ row }) => row.original.descripcion ?? '-' },
    {
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variante="secundario" onClick={() => abrir(row.original)}>
            Editar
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
        <h1 className="text-2xl font-bold">Categorías</h1>
        <Button onClick={() => abrir(null)}>+ Nueva categoría</Button>
      </div>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {categorias.isLoading && <p className="text-slate-500">Cargando categorías...</p>}
      {categorias.isError && <EstadoError mensaje={handleApiError(categorias.error)} onReintentar={categorias.refetch} />}
      {categorias.data && <DataTable data={categorias.data} columns={columnas} />}
      {modalAbierto && <CategoriaFormModal categoria={seleccionada} onCerrar={() => setModalAbierto(false)} />}
    </div>
  )
}
