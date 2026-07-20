import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Download, Check, X, Eye } from 'lucide-react'
import { useState } from 'react'

export default function InnovationsInboxPage() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<string>('')
  const { data, isLoading } = useQuery({ queryKey: ['admin-innovations', statusFilter], queryFn: () => adminApi.getInnovations({ status: statusFilter || undefined, limit: 50 }) })
  const updateStatus = useMutation({ mutationFn: ({ id, status }: { id: string; status: string }) => adminApi.updateInnovationStatus(id, { status }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-innovations'] }); toast.success('Status updated') } })
  const innovations = data?.data?.data || []

  const handleExport = async () => {
    try {
      const res = await adminApi.exportInnovations()
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a'); a.href = url; a.download = 'innovations_export.csv'; a.click()
      toast.success('Export downloaded')
    } catch { toast.error('Export failed') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Innovations Inbox</h1>
        <button onClick={handleExport} className="btn-secondary text-sm flex items-center gap-2"><Download className="w-4 h-4" /> Export CSV</button>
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
    </div>
  )
}
