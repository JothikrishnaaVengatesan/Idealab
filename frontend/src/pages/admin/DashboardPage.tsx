import { useQuery } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { Calendar, FolderKanban, Users, Lightbulb, Eye, MousePointerClick, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number | string; color: string }) {
  return (
    <div className="admin-card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold font-display text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboardStats(),
  })

  const stats = data?.data?.data

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-display">Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="admin-card h-24 animate-pulse" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Overview & quick actions for IDEA LAB management</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/events?action=add" className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Event
          </Link>
          <Link to="/admin/projects?action=add" className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Project
          </Link>
          <Link to="/admin/members?action=add" className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Member
          </Link>
          <Link to="/admin/facilities?action=add" className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Facility
          </Link>
          <Link to="/admin/ads?action=add" className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Create Ad
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Calendar className="w-5 h-5 text-neon-cyan" />} label="Total Events" value={stats?.counts?.events || 0} color="bg-neon-cyan/10" />
        <StatCard icon={<FolderKanban className="w-5 h-5 text-neon-blue" />} label="Total Projects" value={stats?.counts?.projects || 0} color="bg-neon-blue/10" />
        <StatCard icon={<Users className="w-5 h-5 text-neon-purple" />} label="Total Members" value={stats?.counts?.members || 0} color="bg-neon-purple/10" />
        <StatCard icon={<Lightbulb className="w-5 h-5 text-yellow-400" />} label="Pending Ideas" value={stats?.counts?.pending_innovations || 0} color="bg-yellow-400/10" />
      </div>

      {/* Ad Performance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="admin-card">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-4 h-4 text-neon-cyan" />
            <span className="text-sm font-medium text-foreground">Total Impressions</span>
          </div>
          <p className="text-3xl font-bold font-display text-foreground">{stats?.ad_performance?.impressions?.toLocaleString() || 0}</p>
        </div>
        <div className="admin-card">
          <div className="flex items-center gap-2 mb-2">
            <MousePointerClick className="w-4 h-4 text-neon-purple" />
            <span className="text-sm font-medium text-foreground">Total Clicks</span>
          </div>
          <p className="text-3xl font-bold font-display text-foreground">{stats?.ad_performance?.clicks?.toLocaleString() || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="admin-card">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {(stats?.recent_activity?.length || 0) > 0 ? (
              stats?.recent_activity?.map((log: any, i: number) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <span className="text-sm text-foreground font-medium">{log.action}</span>
                    {log.entity_type && <span className="text-xs text-muted-foreground ml-2">{log.entity_type}</span>}
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(log.created_at).toLocaleDateString()}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No recent activity</p>
            )}
          </div>
        </div>

        {/* Recent Innovations */}
        <div className="admin-card">
          <h3 className="text-lg font-semibold text-foreground mb-4">Latest Innovations</h3>
          <div className="space-y-3">
            {(stats?.recent_innovations?.length || 0) > 0 ? (
              stats?.recent_innovations?.map((inn: any, i: number) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm text-foreground font-medium">{inn.idea_title}</p>
                    <p className="text-xs text-muted-foreground">{inn.submitter_name}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                    inn.status === 'pending' ? 'bg-yellow-400/10 text-yellow-400' :
                    inn.status === 'approved' ? 'bg-green-400/10 text-green-400' :
                    inn.status === 'rejected' ? 'bg-red-400/10 text-red-400' :
                    'bg-blue-400/10 text-blue-400'
                  }`}>
                    {inn.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No innovations yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
