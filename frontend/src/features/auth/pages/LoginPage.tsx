import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { handleApiError } from '../../../shared/api/handleApiError'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import Input from '../../../shared/ui/Input'
import { errorCampo } from '../../../shared/utils/errorCampo'
import { useAuthStore } from '../../../store/authStore'

const requerido = ({ value }: { value: string }) => (value.trim() ? undefined : 'Campo obligatorio')

export default function LoginPage() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: { username: '', password: '' },
    onSubmit: async ({ value }) => {
      setError('')
      try {
        await login(value.username, value.password)
        navigate(useAuthStore.getState().usuario?.role === 'admin' ? '/admin/resumen' : '/')
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  return (
    <Card className="mx-auto max-w-sm">
      <h1 className="mb-4 text-xl font-bold">Ingresar</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.Field name="username" validators={{ onChange: requerido }}>
          {(field) => (
            <Input
              label="Usuario"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={errorCampo(field.state.meta)}
            />
          )}
        </form.Field>
        <form.Field name="password" validators={{ onChange: requerido }}>
          {(field) => (
            <Input
              label="Contraseña"
              type="password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={errorCampo(field.state.meta)}
            />
          )}
        </form.Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" className="w-full">
          Ingresar
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        ¿No tenés cuenta?{' '}
        <Link to="/register" className="font-semibold text-emerald-700">
          Registrate
        </Link>
      </p>
    </Card>
  )
}
