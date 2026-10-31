
import { create } from 'zustand'
import { authApi } from '@/api/auth.api'

interface AdminUser {
  id: string
  email: string
  full_name: string
  role: string
  is_active?: boolean
}

interface AuthState {
  user: AdminUser | null
  isAuthenticated: boolean
  isLoading: boolean
  accessToken: string | null
  refreshToken: string | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  loadUser: () => Promise<void>
}

const getStoredToken = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  accessToken: getStoredToken('idealab_access_token'),
  refreshToken: getStoredToken('idealab_refresh_token'),

  login: async (email, password) => {
    try {
      const response = await authApi.login(email, password)
      const result = response.data.data
      const user = result.user as AdminUser

      if (!user?.id || !user?.email || user.is_active === false) {
        return false
      }

      sessionStorage.setItem('idealab_access_token', result.access_token)
      sessionStorage.setItem('idealab_refresh_token', result.refresh_token)

      set({
        user,
        accessToken: result.access_token,
        refreshToken: result.refresh_token,
        isAuthenticated: true,
        isLoading: false,
      })

      return true
    } catch (error) {
      console.error('Login failed:', error)
      return false
    }
  },

  logout: async () => {
    try {
      sessionStorage.removeItem('idealab_access_token')
      sessionStorage.removeItem('idealab_refresh_token')
    } catch {
      // Storage may be unavailable.
    }

    set({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
    })

    window.location.href = '/admin/login'
  },

  loadUser: async () => {
    const token = get().accessToken

    if (!token) {
      set({ user: null, isAuthenticated: false, isLoading: false })
      return
    }

    set({ isLoading: true })

    try {
      const response = await authApi.getMe(token)
      const user = response.data.data as AdminUser

      if (!user?.id || !user?.email || user.is_active === false) {
        throw new Error('Admin account is inactive or invalid')
      }

      set({ user, isAuthenticated: true })
    } catch (error) {
      console.error('Session validation failed:', error)

      try {
        sessionStorage.removeItem('idealab_access_token')
        sessionStorage.removeItem('idealab_refresh_token')
      } catch {
        // Storage may be unavailable.
      }

      set({
        user: null,
        isAuthenticated: false,
        accessToken: null,
        refreshToken: null,
      })
    } finally {
      set({ isLoading: false })
    }
  },
}))

// Validate a previously saved session when the app starts.
void useAuthStore.getState().loadUser()
