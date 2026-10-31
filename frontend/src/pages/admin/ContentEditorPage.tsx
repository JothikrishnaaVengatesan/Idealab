import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Save, Loader2, Layout, Newspaper, FolderKanban, Users, Globe, Megaphone, MessageSquareCode, Plus, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

const SECTIONS = [
  { id: 'hero', icon: Layout, label: 'Hero & Ticker' },
  { id: 'events', icon: Newspaper, label: 'Events Section' },
  { id: 'projects', icon: FolderKanban, label: 'Projects Section' },
  { id: 'ecosystem', icon: Globe, label: 'Ecosystem Section' },
  { id: 'join', icon: Users, label: 'Join Us Section' },
  { id: 'contact', icon: MessageSquareCode, label: 'Contact Info' },
  { id: 'branding', icon: Megaphone, label: 'Branding & Stats' },
]

export default function ContentEditorPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeSection, setActiveSection] = useState('hero')
  const [form, setForm] = useState<any>({})
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [announcementText, setAnnouncementText] = useState('')
  const [announcementLink, setAnnouncementLink] = useState('')

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setIsAddModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const { data, isLoading } = useQuery({
    queryKey: ['admin-site-settings'],
    queryFn: () => adminApi.getSiteSettings(),
  })

  const updateMut = useMutation({
    mutationFn: (d: any) => adminApi.updateSiteSettings(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-site-settings'] })
      qc.invalidateQueries({ queryKey: ['public-site-settings'] })
      toast.success('Content saved successfully!')
    },
    onError: (e: any) => toast.error(e.message || 'Failed to save'),
  })

  useEffect(() => {
    if (data?.data?.data) setForm(data.data.data)
  }, [data])

  const set = (key: string, value: string) => setForm((p: any) => ({ ...p, [key]: value }))

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault()
    if (!announcementText.trim()) return
    const formatted = announcementLink.trim()
      ? `<a href="${announcementLink.trim()}">${announcementText.trim()}</a>`
      : announcementText.trim()
    const currentTicker = form.news_ticker_text || ''
    const updated = currentTicker ? `${formatted} · ${currentTicker}` : formatted
    const newForm = { ...form, news_ticker_text: updated }
    setForm(newForm)
    updateMut.mutate(newForm)
    setAnnouncementText('')
    setAnnouncementLink('')
    setIsAddModalOpen(false)
    toast.success('New announcement added!')
  }

  const inputClass = 'w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:outline-none transition'
  const labelClass = 'block text-xs font-medium text-muted-foreground mb-1.5'

  if (isLoading) return (
    <div className="space-y-4">
      {[1,2,3].map(i => <div key={i} className="admin-card h-24 animate-pulse" />)}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display">Homepage Content Editor</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Edit the text and content visible on your public website.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="btn-secondary text-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Announcement
          </button>
          <button
            onClick={() => updateMut.mutate(form)}
            disabled={updateMut.isPending}
            className="btn-primary text-sm flex items-center gap-2"
          >
            {updateMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Section Tabs */}
        <div className="w-full lg:w-52 shrink-0 space-y-1 admin-card p-2">
          {SECTIONS.map(sec => (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all text-left ${
                activeSection === sec.id
                  ? 'bg-neon-cyan/10 text-neon-cyan font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
              }`}
            >
              <sec.icon className="w-4 h-4 shrink-0" />
              {sec.label}
            </button>
          ))}
        </div>

        {/* Editor Panel */}
        <div className="flex-1 admin-card space-y-5">
          {activeSection === 'hero' && (
            <>
              <SectionHeader title="Hero & News Ticker" description="Control the scrolling ticker and brand overlay shown at the top of the homepage." />
              <div>
                <label className={labelClass}>News Ticker HTML</label>
                <p className="text-xs text-muted-foreground mb-2">You can use HTML links like: <code className="bg-white/10 px-1 rounded">{'<a href="/events">Text</a>'}</code></p>
                <textarea rows={3} className={inputClass} value={form.news_ticker_text || ''} onChange={e => set('news_ticker_text', e.target.value)} placeholder="🚀 Registration open for Upcoming Workshops · 🏆 AgroVision AI wins Best Project 2025" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Site Name</label>
                  <input className={inputClass} value={form.site_name || ''} onChange={e => set('site_name', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Tagline</label>
                  <input className={inputClass} value={form.tagline || ''} onChange={e => set('tagline', e.target.value)} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Hero Description</label>
                <textarea rows={3} className={inputClass} value={form.hero_description || ''} onChange={e => set('hero_description', e.target.value)} />
              </div>
            </>
          )}

          {activeSection === 'events' && (
            <>
              <SectionHeader title="Events Section" description="The section on the homepage showcasing upcoming events." />
              <div>
                <label className={labelClass}>Section Tag (small label above title)</label>
                <input className={inputClass} value={form.events_section_tag || 'Latest Opportunities'} onChange={e => set('events_section_tag', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Section Title</label>
                <input className={inputClass} value={form.events_section_title || ''} onChange={e => set('events_section_title', e.target.value)} placeholder="Upcoming Events & Registrations" />
              </div>
              <div>
                <label className={labelClass}>Section Subtitle</label>
                <textarea rows={2} className={inputClass} value={form.events_section_subtitle || ''} onChange={e => set('events_section_subtitle', e.target.value)} placeholder="Join our skill-building programs and workshops..." />
              </div>
            </>
          )}

          {activeSection === 'projects' && (
            <>
              <SectionHeader title="Projects Section" description="The section on the homepage showcasing featured projects." />
              <div>
                <label className={labelClass}>Section Tag</label>
                <input className={inputClass} value={form.projects_section_tag || 'Innovation Gallery'} onChange={e => set('projects_section_tag', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Section Title</label>
                <input className={inputClass} value={form.projects_section_title || ''} onChange={e => set('projects_section_title', e.target.value)} placeholder="Featured Projects" />
              </div>
              <div>
                <label className={labelClass}>Section Subtitle</label>
                <textarea rows={2} className={inputClass} value={form.projects_section_subtitle || ''} onChange={e => set('projects_section_subtitle', e.target.value)} placeholder="Explore the groundbreaking innovations..." />
              </div>
            </>
          )}

          {activeSection === 'ecosystem' && (
            <>
              <SectionHeader title="Ecosystem Section" description="The 'Startups & Industrial Tie-ups' section on the homepage." />
              <div>
                <label className={labelClass}>Section Tag</label>
                <input className={inputClass} value={form.ecosystem_section_tag || 'Collaborative Ecosystem'} onChange={e => set('ecosystem_section_tag', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Section Title</label>
                <input className={inputClass} value={form.ecosystem_section_title || ''} onChange={e => set('ecosystem_section_title', e.target.value)} placeholder="Startups & Industrial Tie-ups" />
              </div>
              <div>
                <label className={labelClass}>Section Subtitle</label>
                <textarea rows={2} className={inputClass} value={form.ecosystem_section_subtitle || ''} onChange={e => set('ecosystem_section_subtitle', e.target.value)} placeholder="Bridging the gap between academic innovation..." />
              </div>
            </>
          )}

          {activeSection === 'join' && (
            <>
              <SectionHeader title="Join Us Section" description="The call-to-action section at the bottom of the homepage." />
              <div>
                <label className={labelClass}>Section Title</label>
                <input className={inputClass} value={form.join_section_title || ''} onChange={e => set('join_section_title', e.target.value)} placeholder="Are you interested to be a part of our IDEA Lab?" />
              </div>
              <div>
                <label className={labelClass}>Section Subtitle</label>
                <textarea rows={2} className={inputClass} value={form.join_section_subtitle || ''} onChange={e => set('join_section_subtitle', e.target.value)} placeholder="Join a community of innovators, builders, and dreamers..." />
              </div>
            </>
          )}

          {activeSection === 'contact' && (
            <>
              <SectionHeader title="Contact Info" description="Contact details shown in the site footer and About page." />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Email</label>
                  <input className={inputClass} value={form.contact_email || ''} onChange={e => set('contact_email', e.target.value)} placeholder="contact@idealab.edu" />
                </div>
                <div>
                  <label className={labelClass}>Phone</label>
                  <input className={inputClass} value={form.contact_phone || ''} onChange={e => set('contact_phone', e.target.value)} placeholder="+91 98765 43210" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Address</label>
                <textarea rows={2} className={inputClass} value={form.contact_address || ''} onChange={e => set('contact_address', e.target.value)} placeholder="Sri Eshwar College of Engineering, Kinathukadavu..." />
              </div>
            </>
          )}

          {activeSection === 'branding' && (
            <>
              <SectionHeader title="Branding & Stats" description="The achievement counters shown on the stats strip." />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className={labelClass}>Projects</label>
                  <input type="number" className={inputClass} value={form.stat_projects || 0} onChange={e => set('stat_projects', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Events</label>
                  <input type="number" className={inputClass} value={form.stat_events || 0} onChange={e => set('stat_events', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Members</label>
                  <input type="number" className={inputClass} value={form.stat_members || 0} onChange={e => set('stat_members', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Patents</label>
                  <input type="number" className={inputClass} value={form.stat_patents || 0} onChange={e => set('stat_patents', e.target.value)} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Vision Text</label>
                <textarea rows={3} className={inputClass} value={form.vision_text || ''} onChange={e => set('vision_text', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Mission Text</label>
                <textarea rows={3} className={inputClass} value={form.mission_text || ''} onChange={e => set('mission_text', e.target.value)} />
              </div>
              <div className="flex items-center gap-4 pt-2">
                <label className={labelClass + ' !mb-0'}>Primary Accent Color</label>
                <input
                  type="color"
                  value={form.primary_color || '#00d4ff'}
                  onChange={e => set('primary_color', e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border border-white/10"
                />
                <code className="text-sm text-neon-cyan">{form.primary_color || '#00d4ff'}</code>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Content / Announcement Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="admin-card w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-bold font-display text-foreground">Add Announcement / Content</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddAnnouncement} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Headline Text *</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. 🏆 Registrations now open for Hackathon 2025"
                  value={announcementText}
                  onChange={e => setAnnouncementText(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Target Link URL (optional)</label>
                <input
                  className={inputClass}
                  placeholder="e.g. /events or /projects"
                  value={announcementLink}
                  onChange={e => setAnnouncementLink(e.target.value)}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                This will automatically add your headline to the top news ticker and save the site content.
              </p>
              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="btn-secondary text-sm">Cancel</button>
                <button type="submit" className="btn-primary text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add to Ticker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="pb-4 border-b border-border">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
    </div>
  )
}
