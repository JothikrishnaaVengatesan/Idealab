import { Link } from 'react-router-dom'

interface EventCardProps {
  event: {
    id: string | number
    title: string
    description?: string | null
    event_date?: string
    type?: string
    status?: string
    thumbnail_url?: string
    poster_url?: string
    is_featured?: boolean
    venue?: string
  }
}

export default function EventCard({ event }: EventCardProps) {
  // Support both 'type' (Supabase) and 'status' (old schema)
  const eventType = event.type || event.status || 'event'
  const isUpcoming = eventType === 'upcoming' || eventType === 'organised'

  let dateStr = 'TBA'
  if (event.event_date) {
    try {
      const d = new Date(event.event_date)
      const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }
      dateStr = d.toLocaleDateString('en-GB', options)
    } catch {
      dateStr = event.event_date
    }
  }

  const description = event.description || ''
  const shortDesc = description.length > 100 ? `${description.slice(0, 100)}...` : description

  return (
    <div className="ev-card">
      <div className="ev-icon">
        <span className="mi">{isUpcoming ? 'event_upcoming' : 'event_available'}</span>
      </div>
      {event.is_featured && (
        <span style={{ fontSize: '0.65rem', background: 'var(--accent)', color: '#fff', padding: '2px 8px', borderRadius: '99px', fontWeight: 700, marginBottom: '0.5rem', display: 'inline-block' }}>
          FEATURED
        </span>
      )}
      <h3>{event.title}</h3>
      <div className="ev-date">{dateStr}</div>
      {event.venue && <div style={{ fontSize: '0.78rem', color: 'var(--text2)', marginBottom: '0.4rem' }}>📍 {event.venue}</div>}
      {shortDesc && <p>{shortDesc}</p>}
      <div className="ev-badge">{eventType.toUpperCase()}</div>

      {isUpcoming && (
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link to={`/events/${event.id}`} className="btn qlink" style={{ fontSize: '.75rem', padding: '.4rem 1rem' }}>
            View Event
          </Link>
        </div>
      )}
    </div>
  )
}
