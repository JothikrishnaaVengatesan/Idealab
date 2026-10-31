import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function MembersManagerPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<any>(null)

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingMember(null)
      setIsModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const { data, isLoading } = useQuery({ queryKey: ['admin-members'], queryFn: () => adminApi.getMembers({ limit: 100 }) })
  const members = data?.data?.data || []

  const [orderedMembers, setOrderedMembers] = useState<any[]>([])
  
  useEffect(() => {
    if (members.length > 0 && orderedMembers.length === 0) {
      setOrderedMembers(members)
    }
  }, [members])

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('index', index.toString())
  }
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    const dragIndex = parseInt(e.dataTransfer.getData('index'), 10)
    if (dragIndex === dropIndex) return
    const newOrder = [...members]
    const [draggedItem] = newOrder.splice(dragIndex, 1)
    newOrder.splice(dropIndex, 0, draggedItem)
    toast.success('Order updated')
  }

  const deleteMut = useMutation({ mutationFn: (id: string) => adminApi.deleteMember(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-members'] }); toast.success('Member removed') }, onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed') })

  const saveMut = useMutation({
    mutationFn: (data: any) => editingMember?.id ? adminApi.updateMember(editingMember.id, data) : adminApi.createMember(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-members'] })
      toast.success(editingMember?.id ? 'Member updated' : 'Member added')
      setIsModalOpen(false)
      setEditingMember(null)
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed to save member'),
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    const payload: Record<string, any> = {
      full_name: fd.get('full_name') as string,
      role: fd.get('role') as string,
      member_type: fd.get('member_type') as string,
      department: (fd.get('department') as string) || null,
      email: (fd.get('email') as string) || null,
      linkedin_url: (fd.get('linkedin_url') as string) || null,
      photo_url: (fd.get('photo_url') as string) || null,
      bio: (fd.get('bio') as string) || null,
      is_visible: fd.get('is_visible') === 'on',
    }
    saveMut.mutate(payload)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Members Manager</h1>
        <button onClick={() => { setEditingMember(null); setIsModalOpen(true); }} className="btn-primary text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>
      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-black/20">
            <th className="w-10"></th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Name</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Role</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Type</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Department</th>
            <th className="text-right py-3 px-4 text-muted-foreground font-medium">Actions</th>
          </tr></thead>
          <tbody>
            {isLoading ? <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">Loading...</td></tr> : members.map((m: any, index: number) => (
              <tr 
                key={m.id} 
                className="border-b border-border/50 hover:bg-white/[0.02]"
                draggable
                onDragStart={(ev) => handleDragStart(ev, index)}
                onDragOver={(ev) => ev.preventDefault()}
                onDrop={(ev) => handleDrop(ev, index)}
              >
                <td className="py-3 px-2 text-center text-muted-foreground cursor-grab active:cursor-grabbing"><GripVertical className="w-4 h-4 inline" /></td>
                <td className="py-3 px-4 text-foreground font-medium">{m.full_name}</td>
                <td className="py-3 px-4 text-muted-foreground">{m.role}</td>
                <td className="py-3 px-4"><span className={`px-2 py-0.5 rounded-full text-xs ${m.member_type === 'faculty' ? 'bg-neon-blue/10 text-neon-blue' : m.member_type === 'alumni' ? 'bg-neon-purple/10 text-neon-purple' : 'bg-neon-cyan/10 text-neon-cyan'}`}>{m.member_type}</span></td>
                <td className="py-3 px-4 text-muted-foreground">{m.department || '—'}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => { setEditingMember(m); setIsModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => { if(confirm('Remove this member?')) deleteMut.mutate(m.id); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 ml-1"><Trash2 className="w-3.5 h-3.5" /></button>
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
              <h2 className="text-lg font-display font-semibold">{editingMember ? 'Edit Member' : 'Add Member'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Full Name</label>
                  <input name="full_name" defaultValue={editingMember?.full_name} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Role</label>
                  <input name="role" defaultValue={editingMember?.role} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Member Type</label>
                  <select name="member_type" defaultValue={editingMember?.member_type || 'student'} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none">
                    <option value="faculty" className="bg-card">Faculty</option>
                    <option value="student" className="bg-card">Student</option>
                    <option value="alumni" className="bg-card">Alumni</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Department</label>
                  <input name="department" defaultValue={editingMember?.department} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Email</label>
                  <input name="email" type="email" defaultValue={editingMember?.email} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">LinkedIn URL</label>
                  <input name="linkedin_url" defaultValue={editingMember?.linkedin_url} placeholder="https://linkedin.com/in/..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Photo URL</label>
                <input name="photo_url" defaultValue={editingMember?.photo_url} placeholder="https://..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Bio</label>
                <textarea name="bio" defaultValue={editingMember?.bio} rows={2} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-neon-cyan/50 focus:outline-none"></textarea>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer mt-2">
                <input name="is_visible" type="checkbox" defaultChecked={editingMember ? editingMember.is_visible : true} className="rounded border-white/10 bg-white/5" />
                Visible to public
              </label>
              
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/5 text-muted-foreground">Cancel</button>
                <button type="submit" disabled={saveMut.isPending} className="px-4 py-2 rounded-lg text-sm font-medium bg-neon-cyan text-black hover:bg-neon-cyan/90 disabled:opacity-50">
                  {saveMut.isPending ? 'Saving...' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
