import { useQuery } from '@tanstack/react-query'
import { publicApi } from '@/api/public.api'
import MemberCard from '@/components/public/MemberCard'
import { motion } from 'framer-motion'
import { useState } from 'react'

const MOCK_MEMBERS = [
  { id: '1', full_name: 'Dr. G. Manimaran', role: 'Asso. Dean Transdisciplinary Studies', department: 'Transdisciplinary Studies', member_type: 'faculty', email: 'gmanimaran@saveetha.ac.in', linkedin_url: 'https://linkedin.com', github_url: 'https://github.com', photo_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80' },
  { id: '2', full_name: 'Dr. R. Anbuselvi', role: 'Faculty Coordinator', department: 'CSE', member_type: 'faculty', email: 'ranbuselvi@saveetha.ac.in', linkedin_url: 'https://linkedin.com', github_url: 'https://github.com', photo_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80' },
  { id: '3', full_name: 'Arjun Mehra', role: 'Student Lead', department: 'CSE Final Year', member_type: 'student', email: 'arjun@example.com', linkedin_url: 'https://linkedin.com', github_url: 'https://github.com', photo_url: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=400&q=80' },
  { id: '4', full_name: 'Priya Rajan', role: 'Design Lead', department: 'IT 3rd Year', member_type: 'student', email: 'priya@example.com', linkedin_url: 'https://linkedin.com', github_url: 'https://github.com', photo_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80' },
  { id: '5', full_name: 'Rohit Sharma', role: 'Tech Lead', department: 'ECE Final Year', member_type: 'student', email: 'rohit@example.com', linkedin_url: 'https://linkedin.com', github_url: 'https://github.com', photo_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80' },
]

export default function MembersPage() {
  const [filter, setFilter] = useState<string | undefined>()

  const { data, isLoading } = useQuery({
    queryKey: ['public-members', filter],
    queryFn: () => publicApi.getMembers({ type: filter }),
  })

  // Use mock data if API is empty/unintegrated
  const apiMembers = data?.data?.data || []
  let members = apiMembers.length > 0 ? apiMembers : MOCK_MEMBERS
  
  if (filter) {
    members = members.filter((m: any) => m.member_type === filter)
  }

  return (
    <div className="pt-24">
      <section className="section-container">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="section-title mb-2">Our <span className="gradient-text">Team</span></h1>
          <p className="section-subtitle mb-8">The brilliant minds behind IDEA LAB</p>
        </motion.div>

        <div className="flex gap-2 mb-8">
          {[undefined, 'faculty', 'student', 'alumni'].map((type) => (
            <button
              key={type ?? 'all'}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === type
                  ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20'
                  : 'text-muted-foreground hover:text-foreground bg-white/5 border border-white/10'
              }`}
            >
              {type ? type.charAt(0).toUpperCase() + type.slice(1) : 'All'}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => <div key={i} className="glass-card h-56 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {members.map((m: any) => <MemberCard key={m.id} member={m} />)}
          </div>
        )}
      </section>
    </div>
  )
}
