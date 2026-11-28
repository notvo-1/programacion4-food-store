import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'
import Button from '../ui/Button'

const linksAdmin = [
  { to: '/admin/resumen', texto: 'Resumen' },
  { to: '/admin/categorias', texto: 'Categorías' },
  { to: '/admin/productos', texto: 'Productos' },
  { to: '/admin/pedidos', texto: 'Pedidos' },
  { to: '/admin/usuarios', texto: 'Usuarios' },
]

export default function Navbar() {
  const usuario = useAuthStore((s) => s.usuario)
  const logout = useAuthStore((s) => s.logout)
  const cantidad = useCartStore((s) => s.items.reduce((suma, i) => suma + i.cantidad, 0))
  const navigate = useNavigate()

  const cerrarSesion = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="bg-emerald-700 text-white shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-bold tracking-tight">
          Food Store
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          <Link to="/">Catálogo</Link>
          <Link to="/carrito">Carrito ({cantidad})</Link>
          {usuario && <Link to="/mis-pedidos">Mis pedidos</Link>}
          {usuario ? (
            <>
              <span className="text-emerald-100">
                {usuario.full_name} ({usuario.role})
              </span>
              <Button variante="secundario" onClick={cerrarSesion}>
                Cerrar sesión
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">Ingresar</Link>
              <Link to="/register">Registrarse</Link>
            </>
          )}
        </nav>
      </div>
      {usuario?.role === 'admin' && (
        <div className="bg-emerald-800">
          <nav className="mx-auto flex max-w-6xl flex-wrap gap-4 px-4 py-2 text-sm">
            <span className="font-semibold text-emerald-200">Panel:</span>
            {linksAdmin.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.texto}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
