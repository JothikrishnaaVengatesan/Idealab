import { useQuery } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { Plus, X, ClipboardCheck } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

export default function AuditLogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isLoading } = useQuery({ queryKey: ['admin-audit'], queryFn: () => adminApi.getAuditLogs({ limit: 50 }) })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [action, setAction] = useState('NOTE')
  const [entity, setEntity] = useState('')
  const [details, setDetails] = useState('')
  const [manualLogs, setManualLogs] = useState<any[]>([])

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setIsModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const fetchedLogs = data?.data?.data || []
  const allLogs = [...manualLogs, ...fetchedLogs]

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault()
    if (!entity.trim()) return
    const newEntry = {
      id: `manual-${Date.now()}`,
      action,
      entity_type: entity.trim(),
      ip_address: '127.0.0.1 (Admin)',
      created_at: new Date().toISOString(),
      details
    }
    setManualLogs(prev => [newEntry, ...prev])
    setIsModalOpen(false)
    setEntity('')
    setDetails('')
    toast.success('Audit note logged successfully')
  }

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:outline-none"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Audit Log</h1>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Audit Note
        </button>
      </div>

      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border">
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Action</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Entity / Details</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Source / IP</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Date</th>
          </tr></thead>
          <tbody>
            {isLoading ? <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">Loading...</td></tr> :
            allLogs.length === 0 ? <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">No activity yet</td></tr> :
            allLogs.map((log: any) => (
              <tr key={log.id} className="border-b border-border/50 hover:bg-white/[0.02]">
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    log.action === 'CREATE' ? 'bg-green-400/10 text-green-400' :
                    log.action === 'UPDATE' ? 'bg-blue-400/10 text-blue-400' :
                    log.action === 'DELETE' ? 'bg-red-400/10 text-red-400' :
                    log.action === 'NOTE' ? 'bg-neon-purple/10 text-neon-purple border border-neon-purple/20' :
                    log.action === 'LOGIN' ? 'bg-neon-cyan/10 text-neon-cyan' :
                    'bg-white/5 text-muted-foreground'
                  }`}>{log.action}</span>
                </td>
                <td className="py-3 px-4 text-muted-foreground">
                  <span className="text-foreground font-medium">{log.entity_type || '—'}</span>
                  {log.details && <p className="text-xs text-muted-foreground/80 mt-0.5">{log.details}</p>}
                </td>
                <td className="py-3 px-4 text-muted-foreground font-mono text-xs">{log.ip_address || '—'}</td>
                <td className="py-3 px-4 text-muted-foreground">{new Date(log.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Audit Note Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="admin-card w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-bold font-display text-foreground">Log Audit Note</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddLog} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Action Type</label>
                <select className={inputClass} value={action} onChange={e => setAction(e.target.value)}>
                  <option value="NOTE">NOTE (Audit / Admin note)</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="UPDATE">UPDATE</option>
                  <option value="CREATE">CREATE</option>
                  <option value="SECURITY">SECURITY</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Entity / Area *</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. Database Backup, Banner Update"
                  value={entity}
                  onChange={e => setEntity(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Details / Note Description</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  placeholder="Details of the manual action or observation..."
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary text-sm">Cancel</button>
                <button type="submit" className="btn-primary text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
