import { useState, useRef, useEffect } from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import { useUIStore } from '@/store/ui.store'
import { useAuthStore } from '@/store/auth.store'
import {
  Menu, LogOut, User, Plus, Calendar, FolderKanban,
  Users as UsersIcon, Building2, Megaphone, Lightbulb, Image, UserPlus
} from 'lucide-react'

export default function AdminLayout() {
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setQuickAddOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const quickActions = [
    { label: 'Event', icon: Calendar, path: '/admin/events?action=add' },
    { label: 'Project', icon: FolderKanban, path: '/admin/projects?action=add' },
    { label: 'Member', icon: UsersIcon, path: '/admin/members?action=add' },
    { label: 'Facility', icon: Building2, path: '/admin/facilities?action=add' },
    { label: 'Advertisement', icon: Megaphone, path: '/admin/ads?action=add' },
    { label: 'Innovation / Idea', icon: Lightbulb, path: '/admin/innovations?action=add' },
    { label: 'Media File', icon: Image, path: '/admin/media?action=add' },
    ...(user?.role === 'super_admin' ? [{ label: 'Admin User', icon: UserPlus, path: '/admin/users?action=add' }] : []),
  ]

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />

      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* Top Bar */}
        <div className="admin-topbar">
          <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-white/5 text-muted-foreground" id="toggle-sidebar">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            {/* Quick Add Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setQuickAddOpen(!quickAddOpen)}
                className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5 font-medium shadow-sm shadow-neon-cyan/20"
                id="quick-add-btn"
                title="Add new content or form"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Content</span>
              </button>

              {quickAddOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-card border border-border shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border">
                    Quick Create Form
                  </div>
                  {quickActions.map((action) => (
                    <button
                      key={action.path}
                      onClick={() => {
                        setQuickAddOpen(false)
                        navigate(action.path)
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-foreground/90 hover:text-neon-cyan hover:bg-white/5 transition-colors text-left"
                    >
                      <Plus className="w-3.5 h-3.5 text-neon-cyan/70 shrink-0" />
                      <action.icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span>{action.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-neon-blue flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="hidden sm:block">
                <p className="text-foreground font-medium text-xs">{user?.full_name || 'Admin'}</p>
                <p className="text-muted-foreground text-[10px]">{user?.role?.replace('_', ' ')}</p>
              </div>
            </div>
            <button onClick={() => { logout(); window.location.href = '/admin/login' }} className="p-2 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-destructive transition-colors" id="logout-btn">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
