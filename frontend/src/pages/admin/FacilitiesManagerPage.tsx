import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function FacilitiesManagerPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingFacility, setEditingFacility] = useState<any>(null)

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingFacility(null)
      setIsModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const { data, isLoading } = useQuery({ queryKey: ['admin-facilities'], queryFn: () => adminApi.getFacilities() })
  const facilities = data?.data?.data || []

  const [orderedFacilities, setOrderedFacilities] = useState<any[]>([])
  
  useEffect(() => {
    if (facilities.length > 0 && orderedFacilities.length === 0) {
      setOrderedFacilities(facilities)
    }
  }, [facilities])

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('index', index.toString())
  }
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    const dragIndex = parseInt(e.dataTransfer.getData('index'), 10)
    if (dragIndex === dropIndex) return
    const newOrder = [...facilities]
    const [draggedItem] = newOrder.splice(dragIndex, 1)
    newOrder.splice(dropIndex, 0, draggedItem)
    toast.success('Order updated')
  }

  const deleteMut = useMutation({ mutationFn: (id: string) => adminApi.deleteFacility(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-facilities'] }); toast.success('Facility deleted') }, onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed') })

  const saveMut = useMutation({
    mutationFn: (data: any) => editingFacility?.id ? adminApi.updateFacility(editingFacility.id, data) : adminApi.createFacility(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-facilities'] })
      toast.success(editingFacility?.id ? 'Facility updated' : 'Facility added')
      setIsModalOpen(false)
      setEditingFacility(null)
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed to save facility'),
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    const payload: Record<string, any> = {
      name: fd.get('name') as string,
      icon_emoji: (fd.get('icon_emoji') as string) || null,
      description: (fd.get('description') as string) || null,
      image_url: (fd.get('image_url') as string) || null,
      is_visible: fd.get('is_visible') === 'on',
    }
    saveMut.mutate(payload)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Facilities Manager</h1>
        <button onClick={() => { setEditingFacility(null); setIsModalOpen(true); }} className="btn-primary text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Facility
        </button>
      </div>
      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-black/20">
            <th className="w-10"></th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Icon</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Name</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Description</th>
            <th className="text-right py-3 px-4 text-muted-foreground font-medium">Actions</th>
          </tr></thead>
          <tbody>
            {isLoading ? <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Loading...</td></tr> : facilities.map((f: any, index: number) => (
              <tr 
                key={f.id} 
                className="border-b border-border/50 hover:bg-white/[0.02]"
                draggable
                onDragStart={(ev) => handleDragStart(ev, index)}
                onDragOver={(ev) => ev.preventDefault()}
                onDrop={(ev) => handleDrop(ev, index)}
              >
                <td className="py-3 px-2 text-center text-muted-foreground cursor-grab active:cursor-grabbing"><GripVertical className="w-4 h-4 inline" /></td>
                <td className="py-3 px-4"><span className="text-xl">{f.icon_emoji || '🔧'}</span></td>
                <td className="py-3 px-4 text-foreground font-medium">{f.name}</td>
                <td className="py-3 px-4 text-muted-foreground max-w-xs truncate">{f.description}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => { setEditingFacility(f); setIsModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => { if(confirm('Remove this facility?')) deleteMut.mutate(f.id); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 ml-1"><Trash2 className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-border flex justify-between items-center">
              <h2 className="text-lg font-display font-semibold">{editingFacility ? 'Edit Facility' : 'Add Facility'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-4 gap-4">
                <div className="col-span-3">
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Name</label>
                  <input name="name" defaultValue={editingFacility?.name} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Emoji Icon</label>
                  <input name="icon_emoji" defaultValue={editingFacility?.icon_emoji} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Description</label>
                <textarea name="description" defaultValue={editingFacility?.description} rows={3} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none"></textarea>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Image URL</label>
                <input name="image_url" defaultValue={editingFacility?.image_url} placeholder="https://..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer mt-2">
                <input name="is_visible" type="checkbox" defaultChecked={editingFacility ? editingFacility.is_visible : true} className="rounded border-white/10 bg-white/5" />
                Visible to public
              </label>
              
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/5 text-muted-foreground">Cancel</button>
                <button type="submit" disabled={saveMut.isPending} className="px-4 py-2 rounded-lg text-sm font-medium bg-neon-cyan text-black hover:bg-neon-cyan/90 disabled:opacity-50">
                  {saveMut.isPending ? 'Saving...' : 'Save Facility'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
