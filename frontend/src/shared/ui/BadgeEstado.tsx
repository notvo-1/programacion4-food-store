const colores: Record<string, string> = {
  PENDIENTE: 'bg-amber-100 text-amber-800',
  EN_PREPARACION: 'bg-blue-100 text-blue-800',
  ENTREGADO: 'bg-emerald-100 text-emerald-800',
  CANCELADO: 'bg-red-100 text-red-800',
}

export default function BadgeEstado({ estado }: { estado: string }) {
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${colores[estado] ?? 'bg-slate-100 text-slate-700'}`}>
      {estado.replace('_', ' ')}
    </span>
  )
}
