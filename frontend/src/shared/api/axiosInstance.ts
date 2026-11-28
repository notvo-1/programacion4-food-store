import axios from 'axios'

let alSesionVencida: () => void = () => {}

export const registrarSesionVencida = (fn: () => void) => {
  alSesionVencida = fn
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1',
  withCredentials: true,
})

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const url = error.config?.url ?? ''
      const detail = (error.response?.data as { detail?: unknown } | undefined)?.detail
      const esAuth = url.includes('/auth/token') || url.includes('/auth/me')
      const sesionInvalida = error.response?.status === 401 && !esAuth
      const cuentaDesactivada = error.response?.status === 400 && detail === 'Cuenta de usuario desactivada'
      if (sesionInvalida || cuentaDesactivada) alSesionVencida()
    }
    return Promise.reject(error)
  },
)
