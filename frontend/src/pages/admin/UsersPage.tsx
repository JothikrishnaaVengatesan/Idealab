import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Plus, Trash2, Shield, ShieldCheck } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function UsersPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isLoading } = useQuery({ queryKey: ['admin-users'], queryFn: () => adminApi.getUsers() })
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ email: '', full_name: '', password: '', role: 'content_admin' })

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setShowCreate(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const createMut = useMutation({
    mutationFn: () => adminApi.createUser(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); setShowCreate(false); setForm({ email: '', full_name: '', password: '', role: 'content_admin' }); toast.success('User created') },
    onError: () => toast.error('Failed to create user'),
  })
  const deleteMut = useMutation({ mutationFn: (id: string) => adminApi.deleteUser(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('User deleted') }, onError: (e: any) => toast.error(e.response?.data?.detail || 'Failed') })

  const users = data?.data?.data || []
  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:outline-none"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Admin Users</h1>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary text-sm flex items-center gap-2"><Plus className="w-4 h-4" /> Add User</button>
      </div>

      {showCreate && (
        <div className="admin-card space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Create Admin User</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input className={inputClass} placeholder="Full name" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} />
            <input className={inputClass} placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            <input className={inputClass} placeholder="Password" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            <select className={inputClass} value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
              <option value="content_admin">Content Admin</option>
              <option value="ad_manager">Ad Manager</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <button onClick={() => createMut.mutate()} className="btn-primary text-sm">Create User</button>
        </div>
      )}

      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border">
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Name</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Email</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Role</th>
            <th className="text-left py-3 px-4 text-muted-foreground font-medium">Status</th>
            <th className="text-right py-3 px-4 text-muted-foreground font-medium">Actions</th>
          </tr></thead>
          <tbody>
            {isLoading ? <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Loading...</td></tr> : users.map((u: any) => (
              <tr key={u.id} className="border-b border-border/50 hover:bg-white/[0.02]">
                <td className="py-3 px-4 text-foreground font-medium flex items-center gap-2">
                  {u.role === 'super_admin' ? <ShieldCheck className="w-4 h-4 text-neon-cyan" /> : <Shield className="w-4 h-4 text-muted-foreground" />}
                  {u.full_name}
                </td>
                <td className="py-3 px-4 text-muted-foreground">{u.email}</td>
                <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-xs bg-neon-cyan/10 text-neon-cyan">{u.role?.replace('_', ' ')}</span></td>
                <td className="py-3 px-4"><span className={`w-2 h-2 rounded-full inline-block ${u.is_active ? 'bg-green-400' : 'bg-red-400'}`} /></td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => deleteMut.mutate(u.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
