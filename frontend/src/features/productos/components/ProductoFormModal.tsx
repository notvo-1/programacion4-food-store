import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import Button from '../../../shared/ui/Button'
import Input, { Campo, estiloCampo } from '../../../shared/ui/Input'
import Modal from '../../../shared/ui/Modal'
import { errorCampo } from '../../../shared/utils/errorCampo'
import { useCategorias } from '../../categorias/hooks/useCategorias'
import { useGuardarProducto } from '../hooks/useProductos'
import type { Producto } from '../types/producto'

interface ProductoFormModalProps {
  producto: Producto | null
  onCerrar: () => void
}

export default function ProductoFormModal({ producto, onCerrar }: ProductoFormModalProps) {
  const categorias = useCategorias()
  const guardar = useGuardarProducto()
  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: {
      nombre: producto?.nombre ?? '',
      descripcion: producto?.descripcion ?? '',
      precio_base: producto?.precio_base ?? 0,
      imagen_url: producto?.imagen_url ?? '',
      stock: producto?.stock ?? 0,
      disponible: producto?.disponible ?? true,
      categoria_id: producto?.categoria_id ?? categorias.data?.[0]?.id ?? 0,
    },
    onSubmit: async ({ value }) => {
      setError('')
      try {
        await guardar.mutateAsync({ id: producto?.id, datos: value })
        onCerrar()
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  return (
    <Modal titulo={producto ? 'Editar producto' : 'Nuevo producto'} onCerrar={onCerrar}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.Field
          name="nombre"
          validators={{ onChange: ({ value }) => (value.trim() ? undefined : 'Campo obligatorio') }}
        >
          {(field) => (
            <Input
              label="Nombre"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={errorCampo(field.state.meta)}
            />
          )}
        </form.Field>
        <form.Field name="descripcion">
          {(field) => (
            <Input
              label="Descripción"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          )}
        </form.Field>
        <form.Field
          name="categoria_id"
          validators={{ onChange: ({ value }) => (value > 0 ? undefined : 'Elegí una categoría') }}
        >
          {(field) => (
            <Campo label="Categoría" error={errorCampo(field.state.meta)}>
              <select
                className={estiloCampo}
                value={field.state.value}
                onChange={(e) => field.handleChange(Number(e.target.value))}
                onBlur={field.handleBlur}
              >
                <option value={0}>Seleccionar...</option>
                {categorias.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </Campo>
          )}
        </form.Field>
        <div className="grid grid-cols-2 gap-3">
          <form.Field
            name="precio_base"
            validators={{ onChange: ({ value }) => (value >= 0 ? undefined : 'Debe ser mayor o igual a 0') }}
          >
            {(field) => (
              <Input
                label="Precio"
                type="number"
                min={0}
                value={field.state.value}
                onChange={(e) => field.handleChange(Number(e.target.value))}
                onBlur={field.handleBlur}
                error={errorCampo(field.state.meta)}
              />
            )}
          </form.Field>
          <form.Field
            name="stock"
            validators={{ onChange: ({ value }) => (value >= 0 ? undefined : 'Debe ser mayor o igual a 0') }}
          >
            {(field) => (
              <Input
                label="Stock"
                type="number"
                min={0}
                value={field.state.value}
                onChange={(e) => field.handleChange(Number(e.target.value))}
                onBlur={field.handleBlur}
                error={errorCampo(field.state.meta)}
              />
            )}
          </form.Field>
        </div>
        <form.Field name="imagen_url">
          {(field) => (
            <Input
              label="URL de la imagen"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          )}
        </form.Field>
        <form.Field name="disponible">
          {(field) => (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={field.state.value}
                onChange={(e) => field.handleChange(e.target.checked)}
              />
              Disponible para la venta
            </label>
          )}
        </form.Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" disabled={guardar.isPending}>
            Guardar
          </Button>
        </div>
      </form>
    </Modal>
  )
}
