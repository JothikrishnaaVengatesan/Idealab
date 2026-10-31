import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Search, GripVertical } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function ProjectsManagerPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<any>(null)

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingProject(null)
      setIsModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const { data, isLoading } = useQuery({ queryKey: ['admin-projects', search], queryFn: () => adminApi.getProjects({ search, limit: 50 }) })
  const projects = data?.data?.data || []

  // Local state for drag and drop ordering
  const [orderedProjects, setOrderedProjects] = useState<any[]>([])
  
  useEffect(() => {
    if (projects.length > 0 && orderedProjects.length === 0) {
      setOrderedProjects(projects)
    }
  }, [projects])

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('index', index.toString())
  }
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    const dragIndex = parseInt(e.dataTransfer.getData('index'), 10)
    if (dragIndex === dropIndex) return
    const newOrder = [...projects]
    const [draggedItem] = newOrder.splice(dragIndex, 1)
    newOrder.splice(dropIndex, 0, draggedItem)
    toast.success('Order updated')
  }

  const deleteMut = useMutation({ mutationFn: (id: string) => adminApi.deleteProject(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-projects'] }); toast.success('Project deleted') }, onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed') })

  const saveMut = useMutation({
    mutationFn: (data: any) => editingProject?.id ? adminApi.updateProject(editingProject.id, data) : adminApi.createProject(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-projects'] })
      toast.success(editingProject?.id ? 'Project updated' : 'Project created')
      setIsModalOpen(false)
      setEditingProject(null)
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed to save project'),
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    const yearVal = fd.get('year') as string
    const payload: Record<string, any> = {
      title: fd.get('title') as string,
      category: (fd.get('category') as string) || null,
      status: fd.get('status') as string,
      year: yearVal ? parseInt(yearVal, 10) : null,
      description: (fd.get('description') as string) || null,
      is_visible: fd.get('is_visible') === 'on',
      is_featured: fd.get('is_featured') === 'on',
    }
    saveMut.mutate(payload)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Projects Manager</h1>
        <button onClick={() => { setEditingProject(null); setIsModalOpen(true); }} className="btn-primary text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input type="text" placeholder="Search projects..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:outline-none" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-black/20">
            <th className="w-10"></th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Title</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Category</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Status</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Year</th>
            <th className="text-right py-3 px-4 text-muted-foreground font-medium">Actions</th>
          </tr></thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">Loading...</td></tr>
            ) : projects.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No projects yet</td></tr>
            ) : projects.map((p: any, index: number) => (
              <tr 
                key={p.id} 
                className="border-b border-border/50 hover:bg-white/[0.02]"
                draggable
                onDragStart={(ev) => handleDragStart(ev, index)}
                onDragOver={(ev) => ev.preventDefault()}
                onDrop={(ev) => handleDrop(ev, index)}
              >
                <td className="py-3 px-2 text-center text-muted-foreground cursor-grab active:cursor-grabbing"><GripVertical className="w-4 h-4 inline" /></td>
                <td className="py-3 px-4 text-foreground font-medium">{p.title}</td>
                <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-xs bg-neon-blue/10 text-neon-blue">{p.category || '—'}</span></td>
                <td className="py-3 px-4 text-muted-foreground">{p.status}</td>
                <td className="py-3 px-4 text-muted-foreground">{p.year || '—'}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => { setEditingProject(p); setIsModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => { if(confirm('Are you sure you want to delete this project?')) deleteMut.mutate(p.id); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 ml-1"><Trash2 className="w-3.5 h-3.5" /></button>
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
              <h2 className="text-lg font-display font-semibold">{editingProject ? 'Edit Project' : 'Add Project'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Title</label>
                <input name="title" defaultValue={editingProject?.title} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Category</label>
                  <select name="category" defaultValue={editingProject?.category || 'General'} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none">
                    <option value="General" className="bg-card">General</option>
                    <option value="Industrial" className="bg-card">Industrial</option>
                    <option value="Startup" className="bg-card">Startup</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Status</label>
                  <select name="status" defaultValue={editingProject?.status || 'Ongoing'} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none">
                    <option value="Ongoing" className="bg-card">Ongoing</option>
                    <option value="Completed" className="bg-card">Completed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Year</label>
                <input name="year" type="number" defaultValue={editingProject?.year || new Date().getFullYear()} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Description</label>
                <textarea name="description" defaultValue={editingProject?.description} rows={3} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none"></textarea>
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input name="is_visible" type="checkbox" defaultChecked={editingProject ? editingProject.is_visible : true} className="rounded border-white/10 bg-white/5" />
                  Visible to public
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input name="is_featured" type="checkbox" defaultChecked={editingProject?.is_featured ?? false} className="rounded border-white/10 bg-white/5" />
                  Featured
                </label>
              </div>
              
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/5 text-muted-foreground">Cancel</button>
                <button type="submit" disabled={saveMut.isPending} className="px-4 py-2 rounded-lg text-sm font-medium bg-neon-cyan text-black hover:bg-neon-cyan/90 disabled:opacity-50">
                  {saveMut.isPending ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
