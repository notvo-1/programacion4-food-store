import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoVacio from '../../../shared/components/EstadoVacio'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import Input, { Campo, estiloCampo } from '../../../shared/ui/Input'
import { errorCampo } from '../../../shared/utils/errorCampo'
import { formatearPrecio } from '../../../shared/utils/formato'
import { useCartStore } from '../../../store/cartStore'
import { useCrearPedido } from '../hooks/usePedidos'
import type { FormaPago } from '../types/pedido'

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const vaciar = useCartStore((s) => s.vaciar)
  const crearPedido = useCrearPedido()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: { direccion_entrega: '', forma_pago: 'EFECTIVO' as FormaPago, notas: '' },
    onSubmit: async ({ value }) => {
      setError('')
      try {
        await crearPedido.mutateAsync({
          items: items.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
          forma_pago: value.forma_pago,
          direccion_entrega: value.direccion_entrega,
          notas: value.notas.trim() || null,
        })
        vaciar()
        navigate('/mis-pedidos')
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  if (items.length === 0) {
    return (
      <EstadoVacio mensaje="No hay productos en el carrito.">
        <Link to="/" className="mt-3 inline-block font-semibold text-emerald-700">
          Ir al catálogo
        </Link>
      </EstadoVacio>
    )
  }

  return (
    <Card className="mx-auto max-w-lg">
      <h1 className="mb-1 text-xl font-bold">Confirmar pedido</h1>
      <p className="mb-4 text-sm text-slate-500">
        {items.length} producto(s) · Total {formatearPrecio(total)}
      </p>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.Field
          name="direccion_entrega"
          validators={{
            onChange: ({ value }) =>
              value.trim().length >= 5 && value.length <= 200 ? undefined : 'Entre 5 y 200 caracteres',
          }}
        >
          {(field) => (
            <Input
              label="Dirección de entrega"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={errorCampo(field.state.meta)}
            />
          )}
        </form.Field>
        <form.Field name="forma_pago">
          {(field) => (
            <Campo label="Forma de pago">
              <select
                className={estiloCampo}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value as FormaPago)}
              >
                <option value="EFECTIVO">Efectivo</option>
                <option value="TRANSFERENCIA">Transferencia</option>
              </select>
            </Campo>
          )}
        </form.Field>
        <form.Field name="notas">
          {(field) => (
            <Input
              label="Notas (opcional)"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          )}
        </form.Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={crearPedido.isPending}>
          {crearPedido.isPending ? 'Enviando...' : 'Realizar pedido'}
        </Button>
      </form>
    </Card>
  )
}
