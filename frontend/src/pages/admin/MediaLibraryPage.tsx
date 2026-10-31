import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin.api'
import { toast } from 'sonner'
import { Plus, Upload, Trash2, Image as ImageIcon } from 'lucide-react'
import { useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function MediaLibraryPage() {
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isLoading } = useQuery({ queryKey: ['admin-media'], queryFn: () => adminApi.getMedia({ limit: 60 }) })

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      fileRef.current?.click()
      setSearchParams(params => {
        params.delete('action')
        return params
      }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const uploadMut = useMutation({
    mutationFn: (file: File) => { const fd = new FormData(); fd.append('file', file); return adminApi.uploadMedia(fd) },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-media'] }); toast.success('File uploaded') },
    onError: () => toast.error('Upload failed'),
  })
  const deleteMut = useMutation({ mutationFn: (id: string) => adminApi.deleteMedia(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-media'] }); toast.success('File deleted') } })
  const media = data?.data?.data || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display">Media Library</h1>
        <div>
          <input ref={fileRef} type="file" className="hidden" accept="image/*,.pdf,.mp4" onChange={e => { if (e.target.files?.[0]) uploadMut.mutate(e.target.files[0]) }} />
          <button onClick={() => fileRef.current?.click()} className="btn-primary text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add / Upload Media
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {isLoading ? [...Array(12)].map((_, i) => <div key={i} className="aspect-square admin-card animate-pulse" />) :
        media.map((m: any) => (
          <div key={m.id} className="group relative aspect-square admin-card overflow-hidden p-0">
            {m.file_type === 'image' ? (
              <img src={m.url} alt={m.original_name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
                <span className="text-xs text-muted-foreground">{m.file_type}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button onClick={() => deleteMut.mutate(m.id)} className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"><Trash2 className="w-4 h-4" /></button>
            </div>
            <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1">
              <p className="text-[10px] text-white/80 truncate">{m.original_name || m.file_name}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
