import { useState } from 'react'
import { motion } from 'framer-motion'
import { Linkedin, Mail, UserCircle, Github } from 'lucide-react'
import type { Member } from '@/types/admin.types'
import DetailModal from './DetailModal'

interface Props {
  member: Member
}

export default function MemberCard({ member }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Use mock descriptions and links if none are available from the DB yet
  const bio = member.email ? `A dedicated member of the ${member.department || 'IDEA Lab'} team, contributing to various innovative projects and initiatives.` : 'A valuable member of the SEC IDEA LAB community.'

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        onClick={() => setIsModalOpen(true)}
        className="glass-card-hover group text-center p-6 cursor-pointer"
      >
        {/* Avatar */}
        <div className="relative w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-2 border-neon-cyan/20 group-hover:border-neon-cyan/40 transition-colors">
          {member.photo_url ? (
            <img src={member.photo_url} alt={member.full_name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-neon-cyan/20 to-neon-blue/20 flex items-center justify-center">
              <UserCircle className="w-12 h-12 text-neon-cyan/40" />
            </div>
          )}
        </div>

        {/* Info */}
        <h3 className="text-base font-semibold text-foreground mb-1">{member.full_name}</h3>
        <p className="text-sm text-neon-cyan mb-1">{member.role}</p>
        {member.department && (
          <p className="text-xs text-muted-foreground mb-3">{member.department}</p>
        )}

        {/* Type badge */}
        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium mb-3 ${
          member.member_type === 'faculty' ? 'bg-neon-blue/10 text-neon-blue' :
          member.member_type === 'alumni' ? 'bg-neon-purple/10 text-neon-purple' :
          'bg-neon-cyan/10 text-neon-cyan'
        }`}>
          {member.member_type}
        </span>

        {/* Links - prevent event bubbling so clicking a link doesn't open the modal */}
        <div className="flex justify-center gap-3" onClick={e => e.stopPropagation()}>
          {member.linkedin_url && (
            <a href={member.linkedin_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 text-muted-foreground hover:text-neon-cyan hover:bg-neon-cyan/10 transition-all">
              <Linkedin className="w-4 h-4" />
            </a>
          )}
          {member.github_url && (
            <a href={member.github_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10 transition-all">
              <Github className="w-4 h-4" />
            </a>
          )}
          {member.email && (
            <a href={`mailto:${member.email}`} className="p-2 rounded-lg bg-white/5 text-muted-foreground hover:text-neon-cyan hover:bg-neon-cyan/10 transition-all">
              <Mail className="w-4 h-4" />
            </a>
          )}
        </div>
      </motion.div>

      <DetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={member.full_name}
        subtitle={member.role}
        badge={member.member_type}
        image={member.photo_url}
        department={member.department}
        description={bio}
        email={member.email}
        linkedin={member.linkedin_url}
        github={member.github_url}
      />
    </>
  )
}
