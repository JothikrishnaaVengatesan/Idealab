import { supabase } from '@/lib/supabase'

export const adminApi = {
  // Dashboard
  getDashboardStats: async () => {
    const [events, projects, members, users] = await Promise.all([
      supabase.from('events').select('*', { count: 'exact', head: true }),
      supabase.from('projects').select('*', { count: 'exact', head: true }),
      supabase.from('members').select('*', { count: 'exact', head: true }),
      supabase.from('admin_users').select('*', { count: 'exact', head: true }),
    ])
    return { 
      data: { 
        data: {
          counts: {
            events: events.count || 0,
            projects: projects.count || 0,
            members: members.count || 0,
            pending_innovations: users.count || 0
          },
          ad_performance: { impressions: 0, clicks: 0 },
          recent_activity: [] as any[],
          recent_innovations: [] as any[]
        }
      }
    }
  },

  // Events
  getEvents: async (params?: Record<string, any>) => {
    let query = supabase.from('events').select('*').order('created_at', { ascending: false })
    if (params?.search) query = query.ilike('title', `%${params.search}%`)
    if (params?.limit) query = query.limit(params.limit as number)
    const { data, error } = await query
    if (error) throw error
    return { data: { data } }
  },
  createEvent: async (payload: any) => {
    const { data, error } = await supabase.from('events').insert(payload).select().single()
    if (error) throw error; return { data: { data } }
  },
  updateEvent: async (id: string, payload: any) => {
    const { data, error } = await supabase.from('events').update(payload).eq('id', id).select().single()
    if (error) throw error; return { data: { data } }
  },
  deleteEvent: async (id: string) => {
    const { error } = await supabase.from('events').delete().eq('id', id)
    if (error) throw error; return { data: { message: "Deleted" } }
  },

  // Projects
  getProjects: async (params?: Record<string, any>) => {
    let query = supabase.from('projects').select('*').order('created_at', { ascending: false })
    if (params?.search) query = query.ilike('title', `%${params.search}%`)
    const { data, error } = await query; if (error) throw error; return { data: { data } }
  },
  createProject: async (payload: any) => {
    const { data, error } = await supabase.from('projects').insert(payload).select().single()
    if (error) throw error; return { data: { data } }
  },
  updateProject: async (id: string, payload: any) => {
    const { data, error } = await supabase.from('projects').update(payload).eq('id', id).select().single()
    if (error) throw error; return { data: { data } }
  },
  deleteProject: async (id: string) => {
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (error) throw error; return { data: { message: "Deleted" } }
  },

  // Members
  getMembers: async (params?: Record<string, any>) => {
    let query = supabase.from('members').select('*').order('created_at', { ascending: false })
    if (params?.search) query = query.ilike('full_name', `%${params.search}%`)
    const { data, error } = await query; if (error) throw error; return { data: { data } }
  },
  createMember: async (payload: any) => {
    const { data, error } = await supabase.from('members').insert(payload).select().single()
    if (error) throw error; return { data: { data } }
  },
  updateMember: async (id: string, payload: any) => {
    const { data, error } = await supabase.from('members').update(payload).eq('id', id).select().single()
    if (error) throw error; return { data: { data } }
  },
  deleteMember: async (id: string) => {
    const { error } = await supabase.from('members').delete().eq('id', id)
    if (error) throw error; return { data: { message: "Deleted" } }
  },

  // Facilities
  getFacilities: async () => {
    const { data, error } = await supabase.from('facilities').select('*').order('created_at', { ascending: false })
    if (error) throw error; return { data: { data } }
  },
  createFacility: async (payload: any) => {
    const { data, error } = await supabase.from('facilities').insert(payload).select().single()
    if (error) throw error; return { data: { data } }
  },
  updateFacility: async (id: string, payload: any) => {
    const { data, error } = await supabase.from('facilities').update(payload).eq('id', id).select().single()
    if (error) throw error; return { data: { data } }
  },
  deleteFacility: async (id: string) => {
    const { error } = await supabase.from('facilities').delete().eq('id', id)
    if (error) throw error; return { data: { message: "Deleted" } }
  },

  // Ads
  getAds: async (params?: Record<string, any>) => {
    let query = supabase.from('ads').select('*').order('created_at', { ascending: false })
    if (params?.search) query = query.ilike('title', `%${params.search}%`)
    const { data, error } = await query
    if (error) throw error; return { data: { data } }
  },
  getAdZones: async () => {
    const { data, error } = await supabase.from('ad_zones').select('*')
    if (error) throw error; return { data: { data } }
  },
  createAd: async (payload: any) => {
    const { data, error } = await supabase.from('ads').insert(payload).select().single()
    if (error) throw error; return { data: { data } }
  },
  updateAd: async (id: string, payload: any) => {
    const { data, error } = await supabase.from('ads').update(payload).eq('id', id).select().single()
    if (error) throw error; return { data: { data } }
  },
  toggleAd: async (id: string) => {
    const { data: ad } = await supabase.from('ads').select('is_active').eq('id', id).single()
    const { data, error } = await supabase.from('ads').update({ is_active: !ad?.is_active }).eq('id', id).select().single()
    if (error) throw error; return { data: { data } }
  },
  deleteAd: async (id: string) => {
    const { error } = await supabase.from('ads').delete().eq('id', id)
    if (error) throw error; return { data: { message: "Deleted" } }
  },

  // Innovations
  getInnovations: async (params?: Record<string, any>) => {
    let query = supabase.from('innovations').select('*').order('submitted_at', { ascending: false })
    if (params?.search) query = query.ilike('idea_title', `%${params.search}%`)
    const { data, error } = await query
    if (error) throw error; return { data: { data } }
  },
  updateInnovationStatus: async (id: string, payload: any) => {
    const { data, error } = await supabase.from('innovations').update(payload).eq('id', id).select().single()
    if (error) throw error; return { data: { data } }
  },
  exportInnovations: async () => {
    const { data, error } = await supabase.from('innovations').select('*').csv()
    if (error) throw error; return { data: new Blob([data], { type: 'text/csv' }) }
  },

  // Media
  getMedia: async (params?: Record<string, any>) => {
    const { data, error } = await supabase.storage.from('idealab-media').list()
    if (error) throw error; 
    const formatted = data.map(f => ({
        id: f.id,
        file_name: f.name,
        original_name: f.name,
        url: supabase.storage.from('idealab-media').getPublicUrl(f.name).data.publicUrl,
        created_at: f.created_at
    }))
    return { data: { data: formatted } }
  },
  uploadMedia: async (formData: FormData) => {
    const file = formData.get('file') as File
    if (!file) throw new Error("No file")
    const ext = file.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(7)}.${ext}`
    
    const { data, error } = await supabase.storage.from('idealab-media').upload(fileName, file, { upsert: true })
    if (error) throw error
    
    const url = supabase.storage.from('idealab-media').getPublicUrl(fileName).data.publicUrl
    return { data: { data: { file_name: fileName, url } } }
  },
  deleteMedia: async (id: string) => {
    // With pure storage, we delete by file_name. The frontend passes file_name as ID.
    const { error } = await supabase.storage.from('idealab-media').remove([id])
    if (error) throw error; return { data: { message: "Deleted" } }
  },

  // Settings
  getSiteSettings: async () => {
    const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
    if (error) throw error; return { data: { data } }
  },
  updateSiteSettings: async (payload: any) => {
    const { data, error } = await supabase.from('site_settings').upsert({ id: 1, ...payload }).select().single()
    if (error) throw error; return { data: { data } }
  },
  getSections: async () => {
    const { data, error } = await supabase.from('section_config').select('*').order('display_order', { ascending: true })
    if (error) throw error; return { data: { data } }
  },
  updateSections: async (payload: any[]) => {
    const { data, error } = await supabase.from('section_config').upsert(payload).select()
    if (error) throw error; return { data: { data } }
  },

  // Users
  getUsers: async () => {
    const { data, error } = await supabase.from('admin_users').select('*')
    if (error) throw error; return { data: { data } }
  },
  createUser: async (payload: any) => {
    const { data, error } = await supabase.from('admin_users').insert(payload).select().single()
    if (error) throw error; return { data: { data } }
  },
  updateUser: async (id: string, payload: any) => {
    const { data, error } = await supabase.from('admin_users').update(payload).eq('id', id).select().single()
    if (error) throw error; return { data: { data } }
  },
  deleteUser: async (id: string) => {
    const { error } = await supabase.from('admin_users').delete().eq('id', id)
    if (error) throw error; return { data: { message: "Deleted" } }
  },

  // Audit
  getAuditLogs: async (params?: Record<string, any>) => {
    return { data: { data: [] } } // Dropped in Supabase native
  },
}
