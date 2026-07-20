import { supabase } from '@/lib/supabase'

export const authApi = {
  login: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    // Mock the Axios response structure to prevent breaking existing components
    return { data: { data: { access_token: data.session.access_token, user: data.user } } }
  },
  refresh: async () => {
    const { data, error } = await supabase.auth.refreshSession()
    if (error) throw error
    if (!data.session) throw new Error("No session")
    return { data: { data: { access_token: data.session.access_token } } }
  },
  getMe: async () => {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return { data: { data: user } }
  },
  logout: async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return { data: { message: "Logged out" } }
  },
}
