import { Link } from 'react-router-dom'
import EstadoVacio from '../../../shared/components/EstadoVacio'

export default function UnauthorizedPage() {
  return (
    <EstadoVacio mensaje="No tenés permiso para ver esta pantalla.">
      <Link to="/" className="mt-3 inline-block font-semibold text-emerald-700">
        Volver al inicio
      </Link>
    </EstadoVacio>
  )
}
