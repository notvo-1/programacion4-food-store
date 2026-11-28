import type { ReactNode } from 'react'

interface EstadoVacioProps {
  mensaje: string
  children?: ReactNode
}

export default function EstadoVacio({ mensaje, children }: EstadoVacioProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
      <p>{mensaje}</p>
      {children}
    </div>
  )
}
