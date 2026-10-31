import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { GripVertical, Eye, EyeOff, Save, Plus, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function DisplaySettingsPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isLoading } = useQuery({ queryKey: ['admin-sections'], queryFn: () => adminApi.getSections() })
  const [sections, setSections] = useState<any[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newKey, setNewKey] = useState('')

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setIsModalOpen(true)
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const updateMut = useMutation({
    mutationFn: (data: any) => adminApi.updateSections(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-sections'] })
      toast.success('Display settings saved')
      setIsModalOpen(false)
    }
  })

  useEffect(() => { if (data?.data?.data) setSections(data.data.data) }, [data])

  const toggleVisibility = (key: string) => {
    setSections(prev => prev.map(s => s.section_key === key ? { ...s, is_visible: !s.is_visible } : s))
  }

  const handleSave = () => {
    updateMut.mutate({ sections: sections.map((s, i) => ({ section_key: s.section_key, is_visible: s.is_visible, display_order: i + 1 })) })
  }

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newLabel.trim()) return
    const key = newKey.trim() || newLabel.toLowerCase().replace(/[^a-z0-9]/g, '_')
    if (sections.some(s => s.section_key === key)) {
      toast.error('A section with this key already exists')
      return
    }
    const newSection = {
      section_key: key,
      label: newLabel.trim(),
      is_visible: true,
      display_order: sections.length + 1
    }
    const updated = [...sections, newSection]
    setSections(updated)
    updateMut.mutate({ sections: updated.map((s, i) => ({ section_key: s.section_key, label: s.label, is_visible: s.is_visible, display_order: i + 1 })) })
    setNewLabel('')
    setNewKey('')
    toast.success('Section added')
  }

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:outline-none"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Display Settings</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsModalOpen(true)} className="btn-secondary text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Section
          </button>
          <button onClick={handleSave} className="btn-primary text-sm flex items-center gap-2">
            <Save className="w-4 h-4" /> Save Order
          </button>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">Toggle visibility and drag to reorder sections on the public site.</p>
      <div className="admin-card space-y-1">
        {isLoading ? <div className="h-40 animate-pulse" /> : sections.map((s: any) => (
          <div key={s.section_key} className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-white/[0.02] border border-transparent hover:border-border transition-all">
            <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
            <button onClick={() => toggleVisibility(s.section_key)} className="shrink-0">
              {s.is_visible ? <Eye className="w-4 h-4 text-green-400" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
            </button>
            <span className="text-sm font-medium text-foreground flex-1">{s.label || s.section_key}</span>
            <span className="text-xs text-muted-foreground">{s.section_key}</span>
          </div>
        ))}
      </div>

      {/* Add Section Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="admin-card w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-bold font-display text-foreground">Add Custom Section</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddSection} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Section Display Name *</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. Highlights & Awards"
                  value={newLabel}
                  onChange={e => {
                    setNewLabel(e.target.value)
                    if (!newKey) setNewKey(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '_'))
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Section Key identifier</label>
                <input
                  className={inputClass}
                  placeholder="e.g. highlights"
                  value={newKey}
                  onChange={e => setNewKey(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary text-sm">Cancel</button>
                <button type="submit" className="btn-primary text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
