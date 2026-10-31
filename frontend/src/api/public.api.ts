import { API_BASE_URL } from './auth.api'

export const publicApi = {
  getSiteSettings: async () => {
    const res = await fetch(`${API_BASE_URL}/public/site-settings`)
    if (!res.ok) throw new Error('Failed to fetch site settings')
    const json = await res.json()
    return { data: { data: json.data } }
  },

  getSections: async () => {
    const res = await fetch(`${API_BASE_URL}/public/sections`)
    if (!res.ok) throw new Error('Failed to fetch sections')
    const json = await res.json()
    return { data: { data: json.data } }
  },

  getEvents: async (params?: { type?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams()
    if (params?.type) query.append('event_type', params.type)
    if (params?.page) query.append('page', String(params.page))
    if (params?.limit) query.append('limit', String(params.limit))
    const res = await fetch(`${API_BASE_URL}/public/events?${query.toString()}`)
    if (!res.ok) throw new Error('Failed to fetch events')
    const json = await res.json()
    return { data: { data: json.data, meta: json.meta } }
  },

  getEvent: async (id: string) => {
    const res = await fetch(`${API_BASE_URL}/public/events/${id}`)
    if (!res.ok) throw new Error('Failed to fetch event')
    const json = await res.json()
    return { data: { data: json.data } }
  },

  getProjects: async (params?: { category?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams()
    if (params?.category) query.append('category', params.category)
    if (params?.page) query.append('page', String(params.page))
    if (params?.limit) query.append('limit', String(params.limit))
    const res = await fetch(`${API_BASE_URL}/public/projects?${query.toString()}`)
    if (!res.ok) throw new Error('Failed to fetch projects')
    const json = await res.json()
    return { data: { data: json.data, meta: json.meta } }
  },

  getProject: async (id: string) => {
    const res = await fetch(`${API_BASE_URL}/public/projects/${id}`)
    if (!res.ok) throw new Error('Failed to fetch project')
    const json = await res.json()
    return { data: { data: json.data } }
  },

  getMembers: async (params?: { type?: string }) => {
    const query = new URLSearchParams()
    if (params?.type) query.append('member_type', params.type)
    const res = await fetch(`${API_BASE_URL}/public/members?${query.toString()}`)
    if (!res.ok) throw new Error('Failed to fetch members')
    const json = await res.json()
    return { data: { data: json.data } }
  },

  getFacilities: async () => {
    const res = await fetch(`${API_BASE_URL}/public/facilities`)
    if (!res.ok) throw new Error('Failed to fetch facilities')
    const json = await res.json()
    return { data: { data: json.data } }
  },

  getAds: async (zone?: string) => {
    if (!zone) return { data: { data: [] } }
    const res = await fetch(`${API_BASE_URL}/public/ads?zone=${encodeURIComponent(zone)}`)
    if (!res.ok) return { data: { data: [] } }
    const json = await res.json()
    return { data: { data: json.data || [] } }
  },

  submitInnovation: async (payload: any) => {
    const res = await fetch(`${API_BASE_URL}/public/innovations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.detail || 'Failed to submit innovation')
    }
    const json = await res.json()
    return { data: { data: json.data } }
  },

  trackImpression: async (adId: string) => {
    await fetch(`${API_BASE_URL}/public/ads/${adId}/impression`, { method: 'POST' }).catch(() => {})
  },

  trackClick: async (adId: string) => {
    await fetch(`${API_BASE_URL}/public/ads/${adId}/click`, { method: 'POST' }).catch(() => {})
  },

  registerForEvent: async (payload: any) => {
    const res = await fetch(`${API_BASE_URL}/public/events/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.detail || 'Registration failed')
    }
    const json = await res.json()
    return { data: { data: json.data } }
  },
}
