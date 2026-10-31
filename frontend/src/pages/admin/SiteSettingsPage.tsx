import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Save, Loader2, Plus, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function SiteSettingsPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isLoading } = useQuery({ queryKey: ['admin-site-settings'], queryFn: () => adminApi.getSiteSettings() })
  const [form, setForm] = useState<any>({})
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [customKey, setCustomKey] = useState('')
  const [customVal, setCustomVal] = useState('')

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setIsAddModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const updateMut = useMutation({ mutationFn: (d: any) => adminApi.updateSiteSettings(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-site-settings'] }); toast.success('Settings saved') } })

  useEffect(() => { if (data?.data?.data) setForm(data.data.data) }, [data])

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customKey.trim()) return
    const key = customKey.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')
    const updated = { ...form, [key]: customVal.trim() }
    setForm(updated)
    updateMut.mutate(updated)
    setCustomKey('')
    setCustomVal('')
    setIsAddModalOpen(false)
    toast.success('Custom setting added')
  }

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:outline-none"

  if (isLoading) return <div className="admin-card h-64 animate-pulse" />

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Site Settings</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsAddModalOpen(true)} className="btn-secondary text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Custom Field
          </button>
          <button onClick={() => updateMut.mutate(form)} disabled={updateMut.isPending} className="btn-primary text-sm flex items-center gap-2">
            {updateMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
          </button>
        </div>
      </div>

      {/* General */}
      <div className="admin-card space-y-4">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">General</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs text-muted-foreground mb-1">Site Name</label><input className={inputClass} value={form.site_name || ''} onChange={e => setForm({...form, site_name: e.target.value})} /></div>
          <div><label className="block text-xs text-muted-foreground mb-1">Tagline</label><input className={inputClass} value={form.tagline || ''} onChange={e => setForm({...form, tagline: e.target.value})} /></div>
        </div>
        <div><label className="block text-xs text-muted-foreground mb-1">Hero Description</label><textarea className={`${inputClass} min-h-[80px]`} value={form.hero_description || ''} onChange={e => setForm({...form, hero_description: e.target.value})} /></div>
      </div>

      {/* Stats */}
      <div className="admin-card space-y-4">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Stats</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div><label className="block text-xs text-muted-foreground mb-1">Projects</label><input type="number" className={inputClass} value={form.stat_projects || 0} onChange={e => setForm({...form, stat_projects: parseInt(e.target.value)})} /></div>
          <div><label className="block text-xs text-muted-foreground mb-1">Events</label><input type="number" className={inputClass} value={form.stat_events || 0} onChange={e => setForm({...form, stat_events: parseInt(e.target.value)})} /></div>
          <div><label className="block text-xs text-muted-foreground mb-1">Members</label><input type="number" className={inputClass} value={form.stat_members || 0} onChange={e => setForm({...form, stat_members: parseInt(e.target.value)})} /></div>
          <div><label className="block text-xs text-muted-foreground mb-1">Patents</label><input type="number" className={inputClass} value={form.stat_patents || 0} onChange={e => setForm({...form, stat_patents: parseInt(e.target.value)})} /></div>
        </div>
      </div>

      {/* Content */}
      <div className="admin-card space-y-4">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Content</h3>
        <div><label className="block text-xs text-muted-foreground mb-1">Vision Text</label><textarea className={`${inputClass} min-h-[80px]`} value={form.vision_text || ''} onChange={e => setForm({...form, vision_text: e.target.value})} /></div>
        <div><label className="block text-xs text-muted-foreground mb-1">Mission Text</label><textarea className={`${inputClass} min-h-[80px]`} value={form.mission_text || ''} onChange={e => setForm({...form, mission_text: e.target.value})} /></div>
      </div>

      {/* Contact */}
      <div className="admin-card space-y-4">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Contact</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs text-muted-foreground mb-1">Email</label><input className={inputClass} value={form.contact_email || ''} onChange={e => setForm({...form, contact_email: e.target.value})} /></div>
          <div><label className="block text-xs text-muted-foreground mb-1">Phone</label><input className={inputClass} value={form.contact_phone || ''} onChange={e => setForm({...form, contact_phone: e.target.value})} /></div>
        </div>
        <div><label className="block text-xs text-muted-foreground mb-1">Address</label><textarea className={`${inputClass} min-h-[60px]`} value={form.contact_address || ''} onChange={e => setForm({...form, contact_address: e.target.value})} /></div>
      </div>

      {/* Theme */}
      <div className="admin-card space-y-4">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Theme</h3>
        <div className="flex items-center gap-4">
          <label className="text-xs text-muted-foreground">Primary Color</label>
          <input type="color" value={form.primary_color || '#00d4ff'} onChange={e => setForm({...form, primary_color: e.target.value})} className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0" />
          <span className="text-sm text-foreground">{form.primary_color}</span>
        </div>
      </div>

      {/* Add Custom Setting Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="admin-card w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-bold font-display text-foreground">Add Custom Setting / Field</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddCustom} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Field Name / Key *</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. linkedin_url, emergency_phone"
                  value={customKey}
                  onChange={e => setCustomKey(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Value *</label>
                <input
                  required
                  className={inputClass}
                  placeholder="Value content or link"
                  value={customVal}
                  onChange={e => setCustomVal(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="btn-secondary text-sm">Cancel</button>
                <button type="submit" className="btn-primary text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Save Setting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
