export interface Member {
  id: string
  full_name: string
  role: string
  department?: string
  batch?: string
  email?: string
  linkedin_url?: string
  github_url?: string
  photo_url?: string
  bio?: string
  member_type: 'faculty' | 'student' | 'alumni'
  is_active: boolean
  is_visible: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Facility {
  id: string
  name: string
  description?: string
  icon_emoji?: string
  image_url?: string
  is_visible: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Innovation {
  id: string
  submitter_name: string
  submitter_email?: string
  department?: string
  roll_number?: string
  idea_title: string
  idea_description: string
  problem_statement?: string
  solution_approach?: string
  attachment_url?: string
  status: 'pending' | 'reviewed' | 'approved' | 'rejected'
  admin_notes?: string
  submitted_at: string
}

export interface SiteSettings {
  id: number
  site_name: string
  tagline?: string
  hero_description?: string
  contact_email?: string
  contact_phone?: string
  contact_address?: string
  stat_projects: number
  stat_events: number
  stat_members: number
  stat_patents: number
  vision_text?: string
  mission_text?: string
  primary_color: string
}

export interface SectionConfig {
  id: number
  section_key: string
  label?: string
  is_visible: boolean
  display_order: number
}

export interface Ad {
  id: string
  title: string
  zone_id?: number
  image_url?: string
  link_url?: string
  alt_text?: string
  is_active: boolean
  impressions: number
  clicks: number
}

export interface MediaItem {
  id: string
  file_name: string
  original_name?: string
  file_type?: string
  url: string
  thumbnail_url?: string
  file_size_kb?: number
  created_at: string
}
