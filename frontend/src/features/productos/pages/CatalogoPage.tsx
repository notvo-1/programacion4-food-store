import { useState } from 'react'
import EstadoError from '../../../shared/components/EstadoError'
import EstadoVacio from '../../../shared/components/EstadoVacio'
import Paginacion from '../../../shared/components/Paginacion'
import Skeleton from '../../../shared/components/Skeleton'
import { handleApiError } from '../../../shared/api/handleApiError'
import Button from '../../../shared/ui/Button'
import { estiloCampo } from '../../../shared/ui/Input'
import { useCartStore } from '../../../store/cartStore'
import { useCategorias } from '../../categorias/hooks/useCategorias'
import ProductoCard from '../components/ProductoCard'
import { useProductos } from '../hooks/useProductos'

const LIMITE = 8

export default function CatalogoPage() {
  const [pagina, setPagina] = useState(0)
  const [texto, setTexto] = useState('')
  const [search, setSearch] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const agregar = useCartStore((s) => s.agregar)

  const categorias = useCategorias()
  const productos = useProductos({
    skip: pagina * LIMITE,
    limit: LIMITE,
    search: search || undefined,
    categoria_id: categoriaId ? Number(categoriaId) : undefined,
  })

  const buscar = () => {
    setPagina(0)
    setSearch(texto)
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Catálogo</h1>
      <form
        className="mb-6 flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          buscar()
        }}
      >
        <input
          className={`${estiloCampo} max-w-xs`}
          placeholder="Buscar por nombre"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <select
          className={`${estiloCampo} max-w-xs`}
          value={categoriaId}
          onChange={(e) => {
            setPagina(0)
            setCategoriaId(e.target.value)
          }}
        >
          <option value="">Todas las categorías</option>
          {categorias.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <Button type="submit">Buscar</Button>
      </form>

      {productos.isLoading && <Skeleton cantidad={LIMITE} />}
      {productos.isError && <EstadoError mensaje={handleApiError(productos.error)} onReintentar={productos.refetch} />}
      {productos.data && productos.data.items.length === 0 && <EstadoVacio mensaje="No hay productos para mostrar." />}
      {productos.data && productos.data.items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {productos.data.items.map((p) => (
              <ProductoCard
                key={p.id}
                producto={p}
                onAgregar={(prod) =>
                  agregar({ producto_id: prod.id, nombre: prod.nombre, precio_unitario: prod.precio_base })
                }
              />
            ))}
          </div>
          <Paginacion pagina={pagina} total={productos.data.total} limite={LIMITE} onCambiar={setPagina} />
        </>
      )}
    </div>
  )
}
