export interface Project {
  id: string
  title: string
  description?: string
  department?: string
  team_members?: string[]
  tech_stack?: string[]
  category?: string
  status: string
  year?: number
  thumbnail_url?: string
  github_url?: string
  demo_url?: string
  is_featured: boolean
  is_visible: boolean
  display_order: number
  created_at: string
  updated_at: string
}
