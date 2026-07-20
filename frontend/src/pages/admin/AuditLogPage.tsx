import { useQuery } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'

export default function AuditLogPage() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-audit'], queryFn: () => adminApi.getAuditLogs({ limit: 50 }) })
  const logs = data?.data?.data || []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold font-display">Audit Log</h1>
      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border">
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Action</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Entity</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">IP Address</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Date</th>
          </tr></thead>
          <tbody>
            {isLoading ? <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">Loading...</td></tr> :
            logs.length === 0 ? <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">No activity yet</td></tr> :
            logs.map((log: any) => (
              <tr key={log.id} className="border-b border-border/50 hover:bg-white/[0.02]">
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    log.action === 'CREATE' ? 'bg-green-400/10 text-green-400' :
                    log.action === 'UPDATE' ? 'bg-blue-400/10 text-blue-400' :
                    log.action === 'DELETE' ? 'bg-red-400/10 text-red-400' :
                    log.action === 'LOGIN' ? 'bg-neon-cyan/10 text-neon-cyan' :
                    'bg-white/5 text-muted-foreground'
                  }`}>{log.action}</span>
                </td>
                <td className="py-3 px-4 text-muted-foreground">{log.entity_type || '—'}</td>
                <td className="py-3 px-4 text-muted-foreground font-mono text-xs">{log.ip_address || '—'}</td>
                <td className="py-3 px-4 text-muted-foreground">{new Date(log.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
