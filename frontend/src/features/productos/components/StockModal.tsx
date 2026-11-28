import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import Button from '../../../shared/ui/Button'
import Input from '../../../shared/ui/Input'
import Modal from '../../../shared/ui/Modal'
import { errorCampo } from '../../../shared/utils/errorCampo'
import { useActualizarStock } from '../hooks/useProductos'
import type { Producto } from '../types/producto'

interface StockModalProps {
  producto: Producto
  onCerrar: () => void
}

export default function StockModal({ producto, onCerrar }: StockModalProps) {
  const actualizar = useActualizarStock()
  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: { stock: producto.stock, disponible: producto.disponible },
    onSubmit: async ({ value }) => {
      setError('')
      try {
        await actualizar.mutateAsync({ id: producto.id, datos: value })
        onCerrar()
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  return (
    <Modal titulo={`Stock de ${producto.nombre}`} onCerrar={onCerrar}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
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
          <Button type="submit" disabled={actualizar.isPending}>
            Guardar
          </Button>
        </div>
      </form>
    </Modal>
  )
}
