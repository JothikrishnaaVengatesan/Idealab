import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

interface AdminUser {
  id: string
  email: string
  full_name: string
  role: string
}

interface AuthState {
  user: AdminUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  loadUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true, // start loading to check session

  login: async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      if (data.user) {
        set({ 
          isAuthenticated: true, 
          user: { 
            id: data.user.id, 
            email: data.user.email || '', 
            full_name: data.user.user_metadata?.full_name || 'Admin', 
            role: 'super_admin' 
          } 
        })
        return true
      }
      return false
    } catch (err) {
      console.error('Login failed', err)
      return false
    }
  },

  logout: async () => {
    await supabase.auth.signOut()
    set({ user: null, isAuthenticated: false })
    window.location.href = '/admin/login'
  },

  loadUser: async () => {
    set({ isLoading: true })
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        set({ 
          isAuthenticated: true, 
          user: { 
            id: session.user.id, 
            email: session.user.email || '', 
            full_name: session.user.user_metadata?.full_name || 'Admin', 
            role: 'super_admin' 
          } 
        })
      } else {
        set({ isAuthenticated: false, user: null })
      }
    } catch {
      set({ isAuthenticated: false, user: null })
    } finally {
      set({ isLoading: false })
    }
  },
}))

// Auto-initialize session on load and listen to changes
supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.user) {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: session.user.id,
        email: session.user.email || '',
        full_name: session.user.user_metadata?.full_name || 'Admin',
        role: 'super_admin'
      },
      isLoading: false
    })
  } else {
    useAuthStore.setState({ isAuthenticated: false, user: null, isLoading: false })
  }
})

// Trigger initial load
useAuthStore.getState().loadUser()
