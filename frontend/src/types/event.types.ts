export interface Event {
  id: string
  title: string
  type: 'attended' | 'organised'
  description?: string
  event_date: string
  venue?: string
  organizer?: string
  prize_won?: string
  participants?: number
  thumbnail_url?: string
  is_featured: boolean
  is_visible: boolean
  tags?: string[]
  created_at: string
  updated_at: string
}
