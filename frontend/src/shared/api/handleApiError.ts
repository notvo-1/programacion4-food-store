import axios from 'axios'

type Detail = string | { msg: string }[] | undefined

export function handleApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'No se pudo conectar con el servidor'
    const detail = (error.response.data as { detail?: Detail } | undefined)?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) return detail.map((d) => d.msg).join('. ')
  }
  return 'Ocurrió un error inesperado'
}
