import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import Button from '../../../shared/ui/Button'
import Input from '../../../shared/ui/Input'
import Modal from '../../../shared/ui/Modal'
import { errorCampo } from '../../../shared/utils/errorCampo'
import { useGuardarCategoria } from '../hooks/useCategorias'
import type { Categoria } from '../types/categoria'

interface CategoriaFormModalProps {
  categoria: Categoria | null
  onCerrar: () => void
}

export default function CategoriaFormModal({ categoria, onCerrar }: CategoriaFormModalProps) {
  const guardar = useGuardarCategoria()
  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: { nombre: categoria?.nombre ?? '', descripcion: categoria?.descripcion ?? '' },
    onSubmit: async ({ value }) => {
      setError('')
      try {
        await guardar.mutateAsync({ id: categoria?.id, datos: value })
        onCerrar()
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  return (
    <Modal titulo={categoria ? 'Editar categoría' : 'Nueva categoría'} onCerrar={onCerrar}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.Field
          name="nombre"
          validators={{
            onChange: ({ value }) =>
              value.trim().length >= 2 && value.length <= 100 ? undefined : 'Entre 2 y 100 caracteres',
          }}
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
