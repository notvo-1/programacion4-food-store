import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { handleApiError } from '../../../shared/api/handleApiError'
import Button from '../../../shared/ui/Button'
import Card from '../../../shared/ui/Card'
import Input from '../../../shared/ui/Input'
import { errorCampo } from '../../../shared/utils/errorCampo'
import { authApi } from '../api/auth'

const minimo = (n: number) => ({ value }: { value: string }) =>
  value.trim().length >= n ? undefined : `Mínimo ${n} caracteres`

const validarEmail = ({ value }: { value: string }) =>
  /^\S+@\S+\.\S+$/.test(value) ? undefined : 'Email inválido'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: { username: '', full_name: '', email: '', password: '' },
    onSubmit: async ({ value }) => {
      setError('')
      try {
        await authApi.register(value)
        navigate('/login')
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  return (
    <Card className="mx-auto max-w-sm">
      <h1 className="mb-4 text-xl font-bold">Crear cuenta</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.Field name="username" validators={{ onChange: minimo(3) }}>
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
        <form.Field name="full_name" validators={{ onChange: minimo(1) }}>
          {(field) => (
            <Input
              label="Nombre completo"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={errorCampo(field.state.meta)}
            />
          )}
        </form.Field>
        <form.Field name="email" validators={{ onChange: validarEmail }}>
          {(field) => (
            <Input
              label="Email"
              type="email"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={errorCampo(field.state.meta)}
            />
          )}
        </form.Field>
        <form.Field name="password" validators={{ onChange: minimo(8) }}>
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
          Registrarme
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        ¿Ya tenés cuenta?{' '}
        <Link to="/login" className="font-semibold text-emerald-700">
          Ingresá
        </Link>
      </p>
    </Card>
  )
}
