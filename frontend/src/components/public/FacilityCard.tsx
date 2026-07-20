import { motion } from 'framer-motion'
import { Wrench } from 'lucide-react'
import type { Facility } from '@/types/admin.types'

interface Props {
  facility: Facility
}

export default function FacilityCard({ facility }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card-hover group overflow-hidden"
    >
      <div className="relative h-40 bg-gradient-to-br from-neon-purple/20 to-neon-pink/10 overflow-hidden">
        {facility.image_url ? (
          <img src={facility.image_url} alt={facility.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl">{facility.icon_emoji || '🔧'}</span>
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          {facility.icon_emoji && <span className="text-xl">{facility.icon_emoji}</span>}
          <h3 className="text-lg font-semibold text-foreground group-hover:text-neon-cyan transition-colors">
            {facility.name}
          </h3>
        </div>
        {facility.description && (
          <p className="text-sm text-muted-foreground line-clamp-3">{facility.description}</p>
        )}
      </div>
    </motion.div>
  )
}
