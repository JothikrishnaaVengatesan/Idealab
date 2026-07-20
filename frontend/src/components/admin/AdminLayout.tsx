import { Outlet } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import { useUIStore } from '@/store/ui.store'
import { useAuthStore } from '@/store/auth.store'
import { Menu, LogOut, User } from 'lucide-react'

export default function AdminLayout() {
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { user, logout } = useAuthStore()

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
