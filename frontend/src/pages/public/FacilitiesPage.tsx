import { useQuery } from '@tanstack/react-query'
import { publicApi } from '@/api/public.api'
import FacilityCard from '@/components/public/FacilityCard'
import { motion } from 'framer-motion'

export default function FacilitiesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['public-facilities'],
    queryFn: () => publicApi.getFacilities(),
  })

  const facilities = data?.data?.data || []

  return (
    <div className="pt-24">
      <section className="section-container">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="section-title mb-2">Lab <span className="gradient-text">Facilities</span></h1>
          <p className="section-subtitle mb-8">State-of-the-art equipment and spaces for innovation</p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="glass-card h-64 animate-pulse" />)}
          </div>
        ) : facilities.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No facilities listed yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map((f: any) => <FacilityCard key={f.id} facility={f} />)}
          </div>
        )}
      </section>
    </div>
  )
}
