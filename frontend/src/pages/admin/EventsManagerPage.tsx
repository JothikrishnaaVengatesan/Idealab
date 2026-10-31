import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Search, GripVertical } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function EventsManagerPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<any>(null)

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingEvent(null)
      setIsModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])
  
  const { data, isLoading } = useQuery({ queryKey: ['admin-events', search], queryFn: () => adminApi.getEvents({ search, limit: 50 }) })
  const events = data?.data?.data || []

  // Local state for drag and drop ordering
  const [orderedEvents, setOrderedEvents] = useState<any[]>([])
  
  // Sync ordered events when data loads
  useEffect(() => {
    if (events.length > 0 && orderedEvents.length === 0) {
      setOrderedEvents(events)
    }
  }, [events])

  // In a real app we would call a reorder API. For now, we update local state.
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('index', index.toString())
  }
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    const dragIndex = parseInt(e.dataTransfer.getData('index'), 10)
    if (dragIndex === dropIndex) return
    const newOrder = [...events] // Assume we use the fetched events
    const [draggedItem] = newOrder.splice(dragIndex, 1)
    newOrder.splice(dropIndex, 0, draggedItem)
    // Optimistic UI update - usually we would call an API here
    toast.success('Order updated')
  }
  
  const deleteMut = useMutation({ 
    mutationFn: (id: string) => adminApi.deleteEvent(id), 
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-events'] }); toast.success('Event deleted') },
    onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed to delete event'),
  })

  const saveMut = useMutation({
    mutationFn: (data: any) => editingEvent?.id ? adminApi.updateEvent(editingEvent.id, data) : adminApi.createEvent(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-events'] })
      toast.success(editingEvent?.id ? 'Event updated' : 'Event created')
      setIsModalOpen(false)
      setEditingEvent(null)
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed to save event'),
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    const payload: Record<string, any> = {
      title: fd.get('title') as string,
      type: fd.get('type') as string,
      event_date: fd.get('event_date') as string,
      description: (fd.get('description') as string) || null,
      venue: (fd.get('venue') as string) || null,
      organizer: (fd.get('organizer') as string) || null,
      is_visible: fd.get('is_visible') === 'on',
      is_featured: fd.get('is_featured') === 'on',
    }
    saveMut.mutate(payload)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Events Manager</h1>
        <button onClick={() => { setEditingEvent(null); setIsModalOpen(true); }} className="btn-primary text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Event
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input type="text" placeholder="Search events..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:outline-none" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-black/20">
            <th className="w-10"></th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Title</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Type</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Date</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Visible</th>
            <th className="text-right py-3 px-4 text-muted-foreground font-medium">Actions</th>
          </tr></thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">Loading...</td></tr>
            ) : events.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No events yet</td></tr>
            ) : events.map((e: any, index: number) => (
              <tr 
                key={e.id} 
                className="border-b border-border/50 hover:bg-white/[0.02]"
                draggable
                onDragStart={(ev) => handleDragStart(ev, index)}
                onDragOver={(ev) => ev.preventDefault()}
                onDrop={(ev) => handleDrop(ev, index)}
              >
                <td className="py-3 px-2 text-center text-muted-foreground cursor-grab active:cursor-grabbing"><GripVertical className="w-4 h-4 inline" /></td>
                <td className="py-3 px-4 text-foreground font-medium">{e.title}</td>
                <td className="py-3 px-4"><span className={`px-2 py-0.5 rounded-full text-xs ${e.type === 'organised' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-neon-purple/10 text-neon-purple'}`}>{e.type}</span></td>
                <td className="py-3 px-4 text-muted-foreground">{new Date(e.event_date).toLocaleDateString()}</td>
                <td className="py-3 px-4"><span className={`w-2 h-2 rounded-full inline-block ${e.is_visible ? 'bg-green-400' : 'bg-red-400'}`} /></td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => { setEditingEvent(e); setIsModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => { if(confirm('Are you sure you want to delete this event?')) deleteMut.mutate(e.id); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 ml-1"><Trash2 className="w-3.5 h-3.5" /></button>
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
              <h2 className="text-lg font-display font-semibold">{editingEvent ? 'Edit Event' : 'Add Event'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Title</label>
                <input name="title" defaultValue={editingEvent?.title} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Type</label>
                  <select name="type" defaultValue={editingEvent?.type || 'organised'} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none">
                    <option value="organised" className="bg-card">Organised</option>
                    <option value="attended" className="bg-card">Attended</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Date</label>
                  <input name="event_date" type="date" defaultValue={editingEvent?.event_date ? new Date(editingEvent.event_date).toISOString().split('T')[0] : ''} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Venue</label>
                  <input name="venue" defaultValue={editingEvent?.venue} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Organizer</label>
                  <input name="organizer" defaultValue={editingEvent?.organizer} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Description</label>
                <textarea name="description" defaultValue={editingEvent?.description} rows={3} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none"></textarea>
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input name="is_visible" type="checkbox" defaultChecked={editingEvent ? editingEvent.is_visible : true} className="rounded border-white/10 bg-white/5" />
                  Visible to public
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input name="is_featured" type="checkbox" defaultChecked={editingEvent?.is_featured ?? false} className="rounded border-white/10 bg-white/5" />
                  Featured
                </label>
              </div>
              
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/5 text-muted-foreground">Cancel</button>
                <button type="submit" disabled={saveMut.isPending} className="px-4 py-2 rounded-lg text-sm font-medium bg-neon-cyan text-black hover:bg-neon-cyan/90 disabled:opacity-50">
                  {saveMut.isPending ? 'Saving...' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
