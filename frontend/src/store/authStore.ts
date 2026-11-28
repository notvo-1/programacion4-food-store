import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi } from '../features/auth/api/auth'
import type { Usuario } from '../features/auth/types/auth'
import { registrarSesionVencida } from '../shared/api/axiosInstance'

interface AuthState {
  usuario: Usuario | null
  cargando: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  checkSession: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      cargando: true,
      login: async (username, password) => {
        await authApi.login(username, password)
        set({ usuario: await authApi.me() })
      },
      logout: async () => {
        try {
          await authApi.logout()
        } finally {
          set({ usuario: null })
        }
      },
      checkSession: async () => {
        try {
          set({ usuario: await authApi.me() })
        } catch {
          set({ usuario: null })
        } finally {
          set({ cargando: false })
        }
      },
    }),
    { name: 'auth', partialize: (state) => ({ usuario: state.usuario }) },
  ),
)

registrarSesionVencida(() => useAuthStore.setState({ usuario: null }))
