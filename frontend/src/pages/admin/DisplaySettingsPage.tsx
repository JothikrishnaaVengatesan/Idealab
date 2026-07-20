import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { GripVertical, Eye, EyeOff, Save } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function DisplaySettingsPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['admin-sections'], queryFn: () => adminApi.getSections() })
  const [sections, setSections] = useState<any[]>([])
  const updateMut = useMutation({ mutationFn: (data: any) => adminApi.updateSections(data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-sections'] }); toast.success('Display settings saved') } })

  useEffect(() => { if (data?.data?.data) setSections(data.data.data) }, [data])

  const toggleVisibility = (key: string) => {
    setSections(prev => prev.map(s => s.section_key === key ? { ...s, is_visible: !s.is_visible } : s))
  }

  const handleSave = () => {
    updateMut.mutate({ sections: sections.map((s, i) => ({ section_key: s.section_key, is_visible: s.is_visible, display_order: i + 1 })) })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Display Settings</h1>
        <button onClick={handleSave} className="btn-primary text-sm flex items-center gap-2"><Save className="w-4 h-4" /> Save Order</button>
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
    </div>
  )
}
