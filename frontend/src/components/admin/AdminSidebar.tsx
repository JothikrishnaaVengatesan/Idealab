import { Link, useLocation } from 'react-router-dom'
import { useUIStore } from '@/store/ui.store'
import { useAuthStore } from '@/store/auth.store'
import {
  LayoutDashboard, Calendar, FolderKanban, Users, Building2,
  Megaphone, Lightbulb, Image, Palette, Settings, UserCog,
  ClipboardList, ChevronLeft, Lightbulb as Logo, FileText, Plus
} from 'lucide-react'

interface MenuItem {
  path: string
  icon: typeof LayoutDashboard
  label: string
  exact?: boolean
  superOnly?: boolean
  addPath?: string
  addTitle?: string
}

interface MenuGroup {
  section: string | null
  items: MenuItem[]
}

const menuItems: MenuGroup[] = [
  { section: null, items: [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  ]},
  { section: 'CONTENT', items: [
    { path: '/admin/content', icon: FileText, label: 'Page Content', addPath: '/admin/content?action=add', addTitle: 'Add Content Item' },
    { path: '/admin/events', icon: Calendar, label: 'Events', addPath: '/admin/events?action=add', addTitle: 'Add Event' },
    { path: '/admin/projects', icon: FolderKanban, label: 'Projects', addPath: '/admin/projects?action=add', addTitle: 'Add Project' },
    { path: '/admin/members', icon: Users, label: 'Members', addPath: '/admin/members?action=add', addTitle: 'Add Member' },
    { path: '/admin/facilities', icon: Building2, label: 'Facilities', addPath: '/admin/facilities?action=add', addTitle: 'Add Facility' },
  ]},
  { section: 'MARKETING', items: [
    { path: '/admin/ads', icon: Megaphone, label: 'Ads Manager', addPath: '/admin/ads?action=add', addTitle: 'Create Ad' },
  ]},
  { section: 'SUBMISSIONS', items: [
    { path: '/admin/innovations', icon: Lightbulb, label: 'Innovations Inbox', addPath: '/admin/innovations?action=add', addTitle: 'Add Innovation' },
  ]},
  { section: 'MEDIA', items: [
    { path: '/admin/media', icon: Image, label: 'Media Library', addPath: '/admin/media?action=add', addTitle: 'Upload Media' },
  ]},
  { section: 'SETTINGS', items: [
    { path: '/admin/settings/display', icon: Palette, label: 'Display Settings', addPath: '/admin/settings/display?action=add', addTitle: 'Add Section' },
    { path: '/admin/settings/site', icon: Settings, label: 'Site Settings', addPath: '/admin/settings/site?action=add', addTitle: 'Edit Settings' },
  ]},
  { section: 'ADMIN', items: [
    { path: '/admin/users', icon: UserCog, label: 'Users', superOnly: true, addPath: '/admin/users?action=add', addTitle: 'Add User' },
    { path: '/admin/audit-log', icon: ClipboardList, label: 'Audit Log' },
  ]},
]

export default function AdminSidebar() {
  const location = useLocation()
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { user } = useAuthStore()

  if (!sidebarOpen) return null

  return (
    <aside className="admin-sidebar">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <Link to="/admin" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-blue flex items-center justify-center">
            <Logo className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold font-display gradient-text">IDEA LAB</span>
        </Link>
        <button onClick={toggleSidebar} className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground lg:hidden">
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {menuItems.map((group, gi) => (
          <div key={gi}>
            {group.section && (
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 pt-4 pb-1">
                {group.section}
              </p>
            )}
            {group.items.map((item) => {
              if (item.superOnly && user?.role !== 'super_admin') return null
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path)
              return (
                <div
                  key={item.path}
                  className={`group flex items-center justify-between rounded-lg transition-all ${
                    isActive
                      ? 'bg-neon-cyan/10 text-neon-cyan font-medium'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  }`}
                >
                  <Link
                    to={item.path}
                    className="flex items-center gap-3 px-3 py-2 flex-1 min-w-0 text-sm"
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                  {item.addPath && (
                    <Link
                      to={item.addPath}
                      title={item.addTitle || `Add ${item.label}`}
                      className="mr-1.5 p-1 rounded-md text-muted-foreground hover:text-neon-cyan hover:bg-white/10 transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Version */}
      <div className="px-5 py-3 border-t border-border">
        <p className="text-[10px] text-muted-foreground">IDEA LAB Admin v1.0</p>
      </div>
    </aside>
  )
}
