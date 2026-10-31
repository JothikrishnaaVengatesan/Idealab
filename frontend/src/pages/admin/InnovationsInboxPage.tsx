import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Download, Check, X, Eye, Plus } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function InnovationsInboxPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setIsModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const { data, isLoading } = useQuery({ queryKey: ['admin-innovations', statusFilter], queryFn: () => adminApi.getInnovations({ status: statusFilter || undefined, limit: 50 }) })
  
  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => adminApi.updateInnovationStatus(id, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-innovations'] }); toast.success('Status updated') }
  })

  const createMut = useMutation({
    mutationFn: (payload: any) => adminApi.createInnovation(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-innovations'] })
      toast.success('Innovation idea added successfully')
      setIsModalOpen(false)
    },
    onError: (e: any) => toast.error(e.message || 'Failed to add innovation'),
  })

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    createMut.mutate({
      idea_title: fd.get('idea_title') as string,
      submitter_name: fd.get('submitter_name') as string,
      email: (fd.get('email') as string) || null,
      department: (fd.get('department') as string) || null,
      roll_number: (fd.get('roll_number') as string) || null,
      status: (fd.get('status') as string) || 'pending',
      idea_description: fd.get('idea_description') as string,
    })
  }

  const innovations = data?.data?.data || []

  const handleExport = async () => {
    try {
      const res = await adminApi.exportInnovations()
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a'); a.href = url; a.download = 'innovations_export.csv'; a.click()
      toast.success('Export downloaded')
    } catch { toast.error('Export failed') }
  }

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:outline-none"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Innovations Inbox</h1>
        <div className="flex items-center gap-3">
          <button onClick={handleExport} className="btn-secondary text-sm flex items-center gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => setIsModalOpen(true)} className="btn-primary text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Innovation
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {['', 'pending', 'reviewed', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${statusFilter === s ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20' : 'bg-white/5 text-muted-foreground border border-white/10'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {isLoading ? <div className="admin-card h-32 animate-pulse" /> : innovations.map((inn: any) => (
          <div key={inn.id} className="admin-card">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-foreground">{inn.idea_title}</h3>
                <p className="text-sm text-muted-foreground">{inn.submitter_name} · {inn.department || 'N/A'} · {inn.roll_number || 'N/A'}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${inn.status === 'pending' ? 'bg-yellow-400/10 text-yellow-400' : inn.status === 'approved' ? 'bg-green-400/10 text-green-400' : inn.status === 'rejected' ? 'bg-red-400/10 text-red-400' : 'bg-blue-400/10 text-blue-400'}`}>{inn.status}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{inn.idea_description}</p>
            <div className="flex gap-2">
              <button onClick={() => updateStatus.mutate({ id: inn.id, status: 'approved' })} className="px-3 py-1.5 rounded-lg text-xs bg-green-400/10 text-green-400 hover:bg-green-400/20 flex items-center gap-1"><Check className="w-3 h-3" /> Approve</button>
              <button onClick={() => updateStatus.mutate({ id: inn.id, status: 'rejected' })} className="px-3 py-1.5 rounded-lg text-xs bg-red-400/10 text-red-400 hover:bg-red-400/20 flex items-center gap-1"><X className="w-3 h-3" /> Reject</button>
              <button onClick={() => updateStatus.mutate({ id: inn.id, status: 'reviewed' })} className="px-3 py-1.5 rounded-lg text-xs bg-blue-400/10 text-blue-400 hover:bg-blue-400/20 flex items-center gap-1"><Eye className="w-3 h-3" /> Reviewed</button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Innovation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="admin-card w-full max-w-xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-bold font-display text-foreground">Add Innovation / Idea</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Idea Title *</label>
                <input required name="idea_title" className={inputClass} placeholder="e.g. Smart Irrigation IoT Node" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Submitter Name *</label>
                  <input required name="submitter_name" className={inputClass} placeholder="Full Name" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Email</label>
                  <input type="email" name="email" className={inputClass} placeholder="student@college.edu" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Department</label>
                  <input name="department" className={inputClass} placeholder="ECE, CSE, Mech..." />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Roll / ID Number</label>
                  <input name="roll_number" className={inputClass} placeholder="21EC001" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Status</label>
                  <select name="status" defaultValue="pending" className={inputClass}>
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Idea Description *</label>
                <textarea required name="idea_description" rows={4} className={inputClass} placeholder="Detailed explanation of the innovation project or prototype..." />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary text-sm">Cancel</button>
                <button type="submit" disabled={createMut.isPending} className="btn-primary text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4" /> {createMut.isPending ? 'Submitting...' : 'Save Innovation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
