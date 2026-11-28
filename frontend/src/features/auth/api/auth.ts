import { api } from '../../../shared/api/axiosInstance'
import type { RegisterData, Usuario } from '../types/auth'

export const authApi = {
  login: async (username: string, password: string) => {
    await api.post('/auth/token', new URLSearchParams({ username, password }))
  },
  register: async (datos: RegisterData) => (await api.post<Usuario>('/auth/register', datos)).data,
  logout: async () => {
    await api.post('/auth/logout')
  },
  me: async () => (await api.get<Usuario>('/auth/me')).data,
}
