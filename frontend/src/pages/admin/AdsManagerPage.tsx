import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Plus, Trash2, ToggleLeft, ToggleRight, Pencil, GripVertical } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function AdsManagerPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAd, setEditingAd] = useState<any>(null)

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingAd(null)
      setIsModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const { data, isLoading } = useQuery({ queryKey: ['admin-ads'], queryFn: () => adminApi.getAds({ limit: 50 }) })
  const { data: zonesData } = useQuery({ queryKey: ['admin-ad-zones'], queryFn: () => adminApi.getAdZones() })
  const zones = zonesData?.data?.data || []

  const toggleMut = useMutation({ mutationFn: (id: string) => adminApi.toggleAd(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-ads'] }); toast.success('Ad toggled') }, onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed') })
  const deleteMut = useMutation({ mutationFn: (id: string) => adminApi.deleteAd(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-ads'] }); toast.success('Ad deleted') }, onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed') })
  const ads = data?.data?.data || []

  const [orderedAds, setOrderedAds] = useState<any[]>([])
  
  useEffect(() => {
    if (ads.length > 0 && orderedAds.length === 0) {
      setOrderedAds(ads)
    }
  }, [ads])

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('index', index.toString())
  }
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    const dragIndex = parseInt(e.dataTransfer.getData('index'), 10)
    if (dragIndex === dropIndex) return
    const newOrder = [...ads]
    const [draggedItem] = newOrder.splice(dragIndex, 1)
    newOrder.splice(dropIndex, 0, draggedItem)
    toast.success('Order updated')
  }

  const saveMut = useMutation({
    mutationFn: (data: any) => editingAd?.id ? adminApi.updateAd(editingAd.id, data) : adminApi.createAd(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-ads'] })
      toast.success(editingAd?.id ? 'Ad updated' : 'Ad created')
      setIsModalOpen(false)
      setEditingAd(null)
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed to save ad'),
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    const zoneIdVal = fd.get('zone_id') as string
    const payload: Record<string, any> = {
      title: fd.get('title') as string,
      link_url: (fd.get('link_url') as string) || null,
      image_url: (fd.get('image_url') as string) || null,
      alt_text: (fd.get('alt_text') as string) || null,
      zone_id: zoneIdVal ? parseInt(zoneIdVal, 10) : null,
      start_date: (fd.get('start_date') as string) || null,
      end_date: (fd.get('end_date') as string) || null,
      is_active: fd.get('is_active') === 'on',
    }
    saveMut.mutate(payload)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Ads Manager</h1>
        <button onClick={() => { setEditingAd(null); setIsModalOpen(true); }} className="btn-primary text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create Ad
        </button>
      </div>
      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-black/20">
            <th className="w-10"></th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Title</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Active</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Impressions</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Clicks</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">CTR</th>
            <th className="text-right py-3 px-4 text-muted-foreground font-medium">Actions</th>
          </tr></thead>
          <tbody>
            {isLoading ? <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">Loading...</td></tr> : ads.length === 0 ? <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">No ads yet</td></tr> : ads.map((ad: any, index: number) => {
              const ctr = ad.impressions > 0 ? ((ad.clicks / ad.impressions) * 100).toFixed(1) : '0.0'
              return (
                <tr 
                  key={ad.id} 
                  className="border-b border-border/50 hover:bg-white/[0.02]"
                  draggable
                  onDragStart={(ev) => handleDragStart(ev, index)}
                  onDragOver={(ev) => ev.preventDefault()}
                  onDrop={(ev) => handleDrop(ev, index)}
                >
                  <td className="py-3 px-2 text-center text-muted-foreground cursor-grab active:cursor-grabbing"><GripVertical className="w-4 h-4 inline" /></td>
                  <td className="py-3 px-4 text-foreground font-medium">{ad.title}</td>
                  <td className="py-3 px-4">
                    <button onClick={() => toggleMut.mutate(ad.id)} className="text-muted-foreground hover:text-foreground">
                      {ad.is_active ? <ToggleRight className="w-5 h-5 text-green-400" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{(ad.impressions || 0).toLocaleString()}</td>
                  <td className="py-3 px-4 text-muted-foreground">{(ad.clicks || 0).toLocaleString()}</td>
                  <td className="py-3 px-4 text-muted-foreground">{ctr}%</td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => { setEditingAd(ad); setIsModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => { if(confirm('Remove this ad?')) deleteMut.mutate(ad.id); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-border flex justify-between items-center">
              <h2 className="text-lg font-display font-semibold">{editingAd ? 'Edit Ad' : 'Create Ad'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Title</label>
                <input name="title" defaultValue={editingAd?.title} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Ad Zone</label>
                <select name="zone_id" defaultValue={editingAd?.zone_id ?? ''} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none">
                  <option value="" className="bg-card">— No zone —</option>
                  {zones.map((z: any) => (
                    <option key={z.id} value={z.id} className="bg-card">{z.label} ({z.dimensions})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Target URL</label>
                <input name="link_url" defaultValue={editingAd?.link_url} placeholder="https://" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Ad Image URL</label>
                <input name="image_url" defaultValue={editingAd?.image_url} placeholder="https://..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Alt Text</label>
                <input name="alt_text" defaultValue={editingAd?.alt_text} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Start Date</label>
                  <input name="start_date" type="date" defaultValue={editingAd?.start_date ? new Date(editingAd.start_date).toISOString().split('T')[0] : ''} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">End Date</label>
                  <input name="end_date" type="date" defaultValue={editingAd?.end_date ? new Date(editingAd.end_date).toISOString().split('T')[0] : ''} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input name="is_active" type="checkbox" defaultChecked={editingAd ? editingAd.is_active : true} className="rounded border-white/10 bg-white/5" />
                Active
              </label>
              
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/5 text-muted-foreground">Cancel</button>
                <button type="submit" disabled={saveMut.isPending} className="px-4 py-2 rounded-lg text-sm font-medium bg-neon-cyan text-black hover:bg-neon-cyan/90 disabled:opacity-50">
                  {saveMut.isPending ? 'Saving...' : 'Save Ad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
