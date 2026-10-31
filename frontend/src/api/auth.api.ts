
const rawUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')
export const API_BASE_URL = rawUrl.endsWith('/api/v1') ? rawUrl : `${rawUrl}/api/v1`

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || 'Login failed')
    }

    return {
      data: {
        data: {
          access_token: result.access_token,
          refresh_token: result.refresh_token,
          user: result.admin,
        },
      },
    }
  },

  refresh: async (refreshToken: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || 'Session refresh failed')
    }

    return { data: { data: result.data } }
  },

  getMe: async (accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || 'Could not fetch admin profile')
    }

    return { data: { data: result.data } }
  },

  logout: async () => {
    return { data: { message: 'Logged out' } }
  },
}
