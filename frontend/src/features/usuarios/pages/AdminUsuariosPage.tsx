import type { ColumnDef } from '@tanstack/react-table'
import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import DataTable from '../../../shared/components/DataTable'
import EstadoError from '../../../shared/components/EstadoError'
import Button from '../../../shared/ui/Button'
import { useAuthStore } from '../../../store/authStore'
import type { Usuario } from '../../auth/types/auth'
import { useCambiarEstadoUsuario, useUsuarios } from '../hooks/useUsuarios'

export default function AdminUsuariosPage() {
  const usuarios = useUsuarios()
  const cambiarEstado = useCambiarEstadoUsuario()
  const yo = useAuthStore((s) => s.usuario)
  const [error, setError] = useState('')

  const cambiar = async (id: number, activar: boolean) => {
    setError('')
    try {
      await cambiarEstado.mutateAsync({ id, activar })
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  const columnas: ColumnDef<Usuario>[] = [
    { header: 'Usuario', accessorKey: 'username' },
    { header: 'Nombre', accessorKey: 'full_name' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Rol', accessorKey: 'role' },
    { header: 'Estado', cell: ({ row }) => (row.original.disabled ? 'Desactivado' : 'Activo') },
    {
      header: 'Acciones',
      cell: ({ row }) => {
        const usuario = row.original
        if (usuario.disabled) return <Button onClick={() => cambiar(usuario.id, true)}>Activar</Button>
        if (usuario.id === yo?.id) return null
        return (
          <Button variante="peligro" onClick={() => cambiar(usuario.id, false)}>
            Desactivar
          </Button>
        )
      },
    },
  ]

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Usuarios</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {usuarios.isLoading && <p className="text-slate-500">Cargando usuarios...</p>}
      {usuarios.isError && <EstadoError mensaje={handleApiError(usuarios.error)} onReintentar={usuarios.refetch} />}
      {usuarios.data && <DataTable data={usuarios.data} columns={columnas} />}
    </div>
  )
}
