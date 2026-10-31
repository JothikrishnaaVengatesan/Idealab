import { API_BASE_URL } from './auth.api'

const getHeaders = (isJson = true) => {
  const token = sessionStorage.getItem('idealab_access_token')
  const headers: Record<string, string> = {}
  if (isJson) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

async function request(endpoint: string, options: RequestInit = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...getHeaders(!isFormData),
      ...(options.headers as Record<string, string>),
    },
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(
      typeof err.detail === 'string'
        ? err.detail
        : JSON.stringify(err.detail || 'Request failed')
    )
  }

  if (res.status === 204) {
    return { data: { message: 'Success' } }
  }

  const json = await res.json()
  return { data: json }
}

export const adminApi = {
  // Dashboard
  getDashboardStats: async () => {
    return request('/admin/dashboard/stats')
  },

  // Events
  getEvents: async (params?: Record<string, any>) => {
    const q = new URLSearchParams()
    if (params?.search) q.append('search', params.search)
    if (params?.limit) q.append('limit', String(params.limit))
    return request(`/admin/events/?${q.toString()}`)
  },
  createEvent: async (payload: any) => {
    return request('/admin/events/', { method: 'POST', body: JSON.stringify(payload) })
  },
  updateEvent: async (id: string, payload: any) => {
    return request(`/admin/events/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
  deleteEvent: async (id: string) => {
    return request(`/admin/events/${id}`, { method: 'DELETE' })
  },

  // Projects
  getProjects: async (params?: Record<string, any>) => {
    const q = new URLSearchParams()
    if (params?.search) q.append('search', params.search)
    return request(`/admin/projects/?${q.toString()}`)
  },
  createProject: async (payload: any) => {
    return request('/admin/projects/', { method: 'POST', body: JSON.stringify(payload) })
  },
  updateProject: async (id: string, payload: any) => {
    return request(`/admin/projects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
  deleteProject: async (id: string) => {
    return request(`/admin/projects/${id}`, { method: 'DELETE' })
  },

  // Members
  getMembers: async (params?: Record<string, any>) => {
    const q = new URLSearchParams()
    if (params?.search) q.append('search', params.search)
    return request(`/admin/members/?${q.toString()}`)
  },
  createMember: async (payload: any) => {
    return request('/admin/members/', { method: 'POST', body: JSON.stringify(payload) })
  },
  updateMember: async (id: string, payload: any) => {
    return request(`/admin/members/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
  deleteMember: async (id: string) => {
    return request(`/admin/members/${id}`, { method: 'DELETE' })
  },

  // Facilities
  getFacilities: async () => {
    return request('/admin/facilities/')
  },
  createFacility: async (payload: any) => {
    return request('/admin/facilities/', { method: 'POST', body: JSON.stringify(payload) })
  },
  updateFacility: async (id: string, payload: any) => {
    return request(`/admin/facilities/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
  deleteFacility: async (id: string) => {
    return request(`/admin/facilities/${id}`, { method: 'DELETE' })
  },

  // Ads
  getAds: async (params?: Record<string, any>) => {
    const q = new URLSearchParams()
    if (params?.search) q.append('search', params.search)
    return request(`/admin/ads/?${q.toString()}`)
  },
  getAdZones: async () => {
    return request('/admin/ads/zones')
  },
  createAd: async (payload: any) => {
    return request('/admin/ads/', { method: 'POST', body: JSON.stringify(payload) })
  },
  updateAd: async (id: string, payload: any) => {
    return request(`/admin/ads/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
  toggleAd: async (id: string) => {
    return request(`/admin/ads/${id}/toggle`, { method: 'PATCH' })
  },
  deleteAd: async (id: string) => {
    return request(`/admin/ads/${id}`, { method: 'DELETE' })
  },

  // Innovations
  getInnovations: async (params?: Record<string, any>) => {
    const q = new URLSearchParams()
    if (params?.status) q.append('status', params.status)
    return request(`/admin/innovations/?${q.toString()}`)
  },
  createInnovation: async (payload: any) => {
    return request('/public/innovations', { method: 'POST', body: JSON.stringify(payload) })
  },
  updateInnovationStatus: async (id: string, payload: any) => {
    return request(`/admin/innovations/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
  exportInnovations: async () => {
    const token = sessionStorage.getItem('idealab_access_token')
    const res = await fetch(`${API_BASE_URL}/admin/innovations/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) throw new Error('Failed to export innovations')
    return { data: await res.blob() }
  },

  // Media
  getMedia: async (params?: Record<string, any>) => {
    return request('/admin/media/')
  },
  uploadMedia: async (formData: FormData) => {
    return request('/admin/media/upload', { method: 'POST', body: formData })
  },
  deleteMedia: async (id: string) => {
    return request(`/admin/media/${id}`, { method: 'DELETE' })
  },

  // Settings
  getSiteSettings: async () => {
    return request('/admin/settings/site')
  },
  updateSiteSettings: async (payload: any) => {
    return request('/admin/settings/site', { method: 'PATCH', body: JSON.stringify(payload) })
  },
  getSections: async () => {
    return request('/admin/settings/sections')
  },
  updateSections: async (payload: any[]) => {
    return request('/admin/settings/sections', {
      method: 'PATCH',
      body: JSON.stringify({ sections: payload }),
    })
  },

  // Users
  getUsers: async () => {
    return request('/admin/users/')
  },
  createUser: async (payload: any) => {
    return request('/admin/users/', {
      method: 'POST',
      body: JSON.stringify({
        email: payload.email,
        full_name: payload.full_name ?? payload.name,
        password: payload.password,
        role: payload.role || 'content_admin',
      }),
    })
  },
  updateUser: async (id: string, payload: any) => {
    return request(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
  deleteUser: async (id: string) => {
    return request(`/admin/users/${id}`, { method: 'DELETE' })
  },

  // Audit
  getAuditLogs: async (params?: Record<string, any>) => {
    return request('/admin/users/audit-logs')
  },
}
