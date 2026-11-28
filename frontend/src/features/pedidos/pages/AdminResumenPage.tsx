import { handleApiError } from '../../../shared/api/handleApiError'
import EstadoError from '../../../shared/components/EstadoError'
import Card from '../../../shared/ui/Card'
import { formatearPrecio } from '../../../shared/utils/formato'
import { useResumenPedidos } from '../hooks/usePedidos'

export default function AdminResumenPage() {
  const resumen = useResumenPedidos()

  if (resumen.isLoading) return <p className="text-slate-500">Cargando resumen...</p>
  if (resumen.isError || !resumen.data) {
    return <EstadoError mensaje={handleApiError(resumen.error)} onReintentar={resumen.refetch} />
  }

  const tarjetas = [
    { titulo: 'Pendientes', valor: String(resumen.data.pendientes) },
    { titulo: 'En preparación', valor: String(resumen.data.en_preparacion) },
    { titulo: 'Entregados', valor: String(resumen.data.entregados) },
    { titulo: 'Cancelados', valor: String(resumen.data.cancelados) },
    { titulo: 'Pedidos de hoy', valor: String(resumen.data.pedidos_hoy) },
    { titulo: 'Ingresos (entregados)', valor: formatearPrecio(resumen.data.ingresos_entregados) },
  ]

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Resumen</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tarjetas.map((t) => (
          <Card key={t.titulo}>
            <p className="text-sm text-slate-500">{t.titulo}</p>
            <p className="text-3xl font-bold text-emerald-700">{t.valor}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
