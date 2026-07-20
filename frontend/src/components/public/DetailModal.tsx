import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, User, Users, Link as LinkIcon, Linkedin, Mail, Github } from 'lucide-react'

export interface DetailModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  subtitle?: string
  badge?: string
  image?: string
  date?: string
  mentor?: string
  team?: string | string[]
  description: string
  // For Members
  email?: string
  linkedin?: string
  github?: string
  department?: string
}

export default function DetailModal({
  isOpen, onClose, title, subtitle, badge, image, date, mentor, team, description, email, linkedin, github, department
}: DetailModalProps) {
  
  if (!isOpen) return null

  const displayTeam = Array.isArray(team) ? team.join(', ') : team

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl max-h-[90vh] bg-[#0a1128] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
            <h2 className="text-xl font-display font-bold text-white pr-8 truncate">{title}</h2>
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-neon-cyan hover:text-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto p-6 space-y-6">
            
            {image && (
              <div className="w-full h-64 sm:h-80 rounded-xl overflow-hidden bg-black/50 border border-white/5">
                <img src={image} alt={title} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="space-y-4">
              {/* Header metadata */}
              <div>
                {(badge || subtitle) && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {badge && <span className="px-3 py-1 rounded-full text-xs font-semibold bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30">{badge}</span>}
                    {subtitle && <span className="px-3 py-1 rounded-full text-xs font-semibold bg-neon-purple/20 text-neon-purple border border-neon-purple/30">{subtitle}</span>}
                  </div>
                )}
              </div>

              {/* Grid Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                {date && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-neon-cyan mt-0.5" />
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">Date / Year</div>
                      <div className="text-sm text-white font-medium">{date}</div>
                    </div>
                  </div>
                )}
                {department && (
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-neon-purple mt-0.5" />
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">Department</div>
                      <div className="text-sm text-white font-medium">{department}</div>
                    </div>
                  </div>
                )}
                {mentor && (
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-neon-blue mt-0.5" />
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">Mentor</div>
                      <div className="text-sm text-white font-medium">{mentor}</div>
                    </div>
                  </div>
                )}
                {displayTeam && (
                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-green-400 mt-0.5" />
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">Team / Students</div>
                      <div className="text-sm text-white font-medium">{displayTeam}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="pt-2">
                <h3 className="text-sm font-semibold text-white mb-2 uppercase tracking-wider">About</h3>
                <div className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
                  {description}
                </div>
              </div>

              {/* Social Links */}
              {(linkedin || email || github) && (
                <div className="pt-4 flex gap-3">
                  {linkedin && (
                    <a href={linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0077b5]/20 text-[#0077b5] hover:bg-[#0077b5] hover:text-white transition-colors text-sm font-medium border border-[#0077b5]/30">
                      <Linkedin className="w-4 h-4" /> LinkedIn Profile
                    </a>
                  )}
                  {github && (
                    <a href={github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white hover:text-black transition-colors text-sm font-medium border border-white/20">
                      <Github className="w-4 h-4" /> GitHub Profile
                    </a>
                  )}
                  {email && (
                    <a href={`mailto:${email}`} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-white hover:bg-white/20 transition-colors text-sm font-medium border border-white/10">
                      <Mail className="w-4 h-4" /> Email Contact
                    </a>
                  )}
                </div>
              )}

            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
