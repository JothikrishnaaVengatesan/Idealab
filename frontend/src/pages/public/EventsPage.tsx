import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '@/api/public.api'
import EventCard from '@/components/public/EventCard'
import { motion } from 'framer-motion'

export default function EventsPage() {
  const [filter, setFilter] = useState<string | undefined>()
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['public-events', filter, page],
    queryFn: () => publicApi.getEvents({ type: filter, page, limit: 12 }),
  })

  const events = data?.data?.data || []
  const meta = data?.data?.meta

  return (
    <div className="pt-24">
      <section className="section-container">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="section-title mb-2">Our <span className="gradient-text">Events</span></h1>
          <p className="section-subtitle mb-8">Workshops, hackathons, competitions, and more</p>
        </motion.div>

        {/* Filters */}
        <div className="flex gap-2 mb-8">
          {[undefined, 'organised', 'attended'].map((type) => (
            <button
              key={type ?? 'all'}
              onClick={() => { setFilter(type); setPage(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === type
                  ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20'
                  : 'text-muted-foreground hover:text-foreground bg-white/5 border border-white/10'
              }`}
            >
              {type === 'organised' ? 'Organised' : type === 'attended' ? 'Attended' : 'All Events'}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card h-80 animate-pulse" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No events found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event: any) => <EventCard key={event.id} event={event} />)}
          </div>
        )}

        {/* Pagination */}
        {meta && meta.total_pages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {[...Array(meta.total_pages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                  page === i + 1
                    ? 'bg-neon-cyan text-background'
                    : 'bg-white/5 text-muted-foreground hover:bg-white/10'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
