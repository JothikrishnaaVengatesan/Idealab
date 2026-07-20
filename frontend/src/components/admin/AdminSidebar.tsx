import { Link, useLocation } from 'react-router-dom'
import { useUIStore } from '@/store/ui.store'
import { useAuthStore } from '@/store/auth.store'
import {
  LayoutDashboard, Calendar, FolderKanban, Users, Building2,
  Megaphone, Lightbulb, Image, Palette, Settings, UserCog,
  ClipboardList, ChevronLeft, Lightbulb as Logo, FileText
} from 'lucide-react'

interface MenuItem {
  path: string
  icon: typeof LayoutDashboard
  label: string
  exact?: boolean
  superOnly?: boolean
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
    { path: '/admin/content', icon: FileText, label: 'Page Content' },
    { path: '/admin/events', icon: Calendar, label: 'Events' },
    { path: '/admin/projects', icon: FolderKanban, label: 'Projects' },
    { path: '/admin/members', icon: Users, label: 'Members' },
    { path: '/admin/facilities', icon: Building2, label: 'Facilities' },
  ]},
  { section: 'MARKETING', items: [
    { path: '/admin/ads', icon: Megaphone, label: 'Ads Manager' },
  ]},
  { section: 'SUBMISSIONS', items: [
    { path: '/admin/innovations', icon: Lightbulb, label: 'Innovations Inbox' },
  ]},
  { section: 'MEDIA', items: [
    { path: '/admin/media', icon: Image, label: 'Media Library' },
  ]},
  { section: 'SETTINGS', items: [
    { path: '/admin/settings/display', icon: Palette, label: 'Display Settings' },
    { path: '/admin/settings/site', icon: Settings, label: 'Site Settings' },
  ]},
  { section: 'ADMIN', items: [
    { path: '/admin/users', icon: UserCog, label: 'Users', superOnly: true },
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
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                    isActive
                      ? 'bg-neon-cyan/10 text-neon-cyan'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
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
