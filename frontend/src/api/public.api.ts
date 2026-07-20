import { supabase } from '@/lib/supabase'

export const publicApi = {
  getSiteSettings: async () => {
    const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
    if (error) throw error; return { data: { data } }
  },
  getSections: async () => {
    const { data, error } = await supabase.from('section_config').select('*').order('display_order', { ascending: true })
    if (error) throw error; return { data: { data } }
  },
  getEvents: async (params?: { type?: string; page?: number; limit?: number }) => {
    let query = supabase.from('events').select('*', { count: 'exact' }).eq('is_visible', true).order('event_date', { ascending: false })
    if (params?.type) query = query.eq('type', params.type)
    if (params?.limit) query = query.limit(params.limit)
    const { data, error, count } = await query
    if (error) throw error; return { data: { data, meta: { current_page: params?.page || 1, total_pages: 1, total: count || 0 } } }
  },
  getEvent: async (id: string) => {
    const { data, error } = await supabase.from('events').select('*').eq('id', id).single()
    if (error) throw error; return { data: { data } }
  },
  getProjects: async (params?: { category?: string; page?: number; limit?: number }) => {
    let query = supabase.from('projects').select('*', { count: 'exact' }).eq('is_visible', true).order('display_order', { ascending: true })
    if (params?.category) query = query.eq('category', params.category)
    if (params?.limit) query = query.limit(params.limit)
    const { data, error, count } = await query
    if (error) throw error; return { data: { data, meta: { current_page: params?.page || 1, total_pages: 1, total: count || 0 } } }
  },
  getProject: async (id: string) => {
    const { data, error } = await supabase.from('projects').select('*').eq('id', id).single()
    if (error) throw error; return { data: { data } }
  },
  getMembers: async (params?: { type?: string }) => {
    let query = supabase.from('members').select('*').eq('is_visible', true).eq('is_active', true).order('display_order', { ascending: true })
    if (params?.type) query = query.eq('member_type', params.type)
    const { data, error } = await query
    if (error) throw error; return { data: { data } }
  },
  getFacilities: async () => {
    const { data, error } = await supabase.from('facilities').select('*').eq('is_visible', true).order('display_order', { ascending: true })
    if (error) throw error; return { data: { data } }
  },
  getAds: async (zone?: string) => {
    if (!zone) return { data: { data: [] } }
    const { data: zData } = await supabase.from('ad_zones').select('id').eq('zone_key', zone).maybeSingle()
    if (!zData) return { data: { data: [] } }
    
    const { data, error } = await supabase.from('ads')
      .select('*')
      .eq('zone_id', zData.id)
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      
    if (error) throw error; return { data: { data } }
  },
  submitInnovation: async (payload: any) => {
    const { data, error } = await supabase.from('innovations').insert(payload).select().single()
    if (error) throw error; return { data: { data } }
  },
  trackImpression: async (adId: string) => {
    const { data: ad } = await supabase.from('ads').select('impressions').eq('id', adId).maybeSingle()
    if (ad) {
        await supabase.from('ads').update({ impressions: ad.impressions + 1 }).eq('id', adId)
    }
  },
  trackClick: async (adId: string) => {
    const { data: ad } = await supabase.from('ads').select('clicks').eq('id', adId).maybeSingle()
    if (ad) {
        await supabase.from('ads').update({ clicks: ad.clicks + 1 }).eq('id', adId)
    }
  },
}
