import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, Loader2, CheckCircle } from 'lucide-react'
import { publicApi } from '@/api/public.api'
import { toast } from 'sonner'

export default function InnovationForm() {
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    submitter_name: '', submitter_email: '', department: '', roll_number: '',
    idea_title: '', idea_description: '', problem_statement: '', solution_approach: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.submitter_name || !form.idea_title || !form.idea_description) {
      toast.error('Please fill in all required fields')
      return
    }
    setLoading(true)
    try {
      await publicApi.submitInnovation(form)
      setSubmitted(true)
      toast.success('Innovation submitted successfully!')
    } catch (err: any) {
      console.error('Innovation submit error:', err)
      toast.error(err?.message || 'Failed to submit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-12 text-center max-w-lg mx-auto"
      >
        <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-foreground mb-2">Submitted!</h3>
        <p className="text-muted-foreground">Your innovation has been submitted for review. We'll get back to you soon.</p>
        <button onClick={() => { setSubmitted(false); setForm({ submitter_name: '', submitter_email: '', department: '', roll_number: '', idea_title: '', idea_description: '', problem_statement: '', solution_approach: '' }) }} className="btn-secondary mt-6">
          Submit Another
        </button>
      </motion.div>
    )
  }

  const inputClass = "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground placeholder-muted-foreground focus:border-neon-cyan/50 focus:ring-1 focus:ring-neon-cyan/20 focus:outline-none transition-all text-sm"

  return (
    <form onSubmit={handleSubmit} className="glass-card p-8 max-w-2xl mx-auto space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Name *</label>
          <input type="text" className={inputClass} placeholder="Your full name" value={form.submitter_name} onChange={e => setForm({...form, submitter_name: e.target.value})} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
          <input type="email" className={inputClass} placeholder="your@email.com" value={form.submitter_email} onChange={e => setForm({...form, submitter_email: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Department</label>
          <input type="text" className={inputClass} placeholder="e.g., CSE, ECE" value={form.department} onChange={e => setForm({...form, department: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Roll Number</label>
          <input type="text" className={inputClass} placeholder="Your roll number" value={form.roll_number} onChange={e => setForm({...form, roll_number: e.target.value})} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Idea Title *</label>
        <input type="text" className={inputClass} placeholder="A short, catchy title for your idea" value={form.idea_title} onChange={e => setForm({...form, idea_title: e.target.value})} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Idea Description *</label>
        <textarea className={`${inputClass} min-h-[120px] resize-y`} placeholder="Describe your innovative idea in detail..." value={form.idea_description} onChange={e => setForm({...form, idea_description: e.target.value})} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Problem Statement</label>
        <textarea className={`${inputClass} min-h-[80px] resize-y`} placeholder="What problem does your idea solve?" value={form.problem_statement} onChange={e => setForm({...form, problem_statement: e.target.value})} />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Solution Approach</label>
        <textarea className={`${inputClass} min-h-[80px] resize-y`} placeholder="How will you implement your solution?" value={form.solution_approach} onChange={e => setForm({...form, solution_approach: e.target.value})} />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 text-base">
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        {loading ? 'Submitting...' : 'Submit Innovation'}
      </button>
    </form>
  )
}
